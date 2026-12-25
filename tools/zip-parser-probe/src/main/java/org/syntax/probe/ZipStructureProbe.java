package org.syntax.probe;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.commons.compress.archivers.zip.ZipArchiveEntry;
import org.apache.commons.compress.archivers.zip.ZipFile;

import java.io.IOException;
import java.io.RandomAccessFile;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.CodingErrorAction;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Enumeration;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

public final class ZipStructureProbe {
    private static final long MAX_ARCHIVE = 25L * 1024 * 1024;
    private static final int MAX_ENTRIES = 64;
    private static final int MAX_CENTRAL = 1024 * 1024;
    private static final Set<String> ROOT = Set.of(
        "manifest.json",
        "META-INF/syntax/publisher.json",
        "META-INF/syntax/publisher.sig"
    );
    private static final Pattern RESERVED = Pattern.compile(
        "(?i)^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\\..*)?$"
    );

    private record Eocd(long offset, long centralOffset, long centralSize, int entries) {}
    private record Range(long start, long end, String name) {}
    private static final class Reject extends Exception {
        final String code;
        Reject(String code, String message) { super(message); this.code = code; }
    }

    public static void main(String[] args) throws Exception {
        if (args.length != 2) throw new IllegalArgumentException("usage: ZipStructureProbe PINNED_ROOT CORPUS_DIR");
        Path pinned = Path.of(args[0]).toAbsolutePath().normalize();
        Path corpus = Path.of(args[1]).toAbsolutePath().normalize();
        if (!Files.isDirectory(pinned) || !Files.isDirectory(corpus))
            throw new IllegalArgumentException("pinned checkout and generated corpus directories must exist");
        ObjectMapper mapper = new ObjectMapper();
        JsonNode index = mapper.readTree(corpus.resolve("corpus-manifest.json").toFile());
        JsonNode cases = index.path("cases");
        JsonNode pinnedIndex = mapper.readTree(pinned.resolve("contracts/fixtures/package.rejection-cases.json").toFile());
        JsonNode pinnedCases = pinnedIndex.path("cases");
        if (!cases.isArray() || cases.size() != 44 || !pinnedCases.isArray() || pinnedCases.size() != cases.size())
            throw new IllegalStateException("expected 44 generated cases matching the pinned fixture index");
        for (int i = 0; i < cases.size(); i++) {
            JsonNode generated = cases.get(i);
            JsonNode source = pinnedCases.get(i);
            if (!generated.path("id").asText().equals(source.path("id").asText())
                    || !generated.path("expectedRejection").asText().equals(source.path("expected").asText()))
                throw new IllegalStateException("generated corpus differs from pinned fixture index at position " + i);
        }
        Path positive = corpus.resolve(index.path("positiveControlArchive").asText());
        preflight(positive);
        System.out.println("PASS ZIP-STRUCTURE positive-control");
        int early = 0, deferred = 0;
        for (JsonNode item : cases) {
            String id = item.path("id").asText();
            String expected = item.path("expectedRejection").asText();
            Path archive = corpus.resolve(item.path("archive").asText());
            if (!Files.isRegularFile(archive)) throw new IllegalStateException("missing generated archive: " + id);
            boolean shouldReject = "reject_before_extraction".equals(expected);
            String expectedCode = item.path("expectedStructuralCode").asText("");
            if (shouldReject != !expectedCode.isEmpty())
                throw new AssertionError("structural diagnostic code declaration mismatch: " + id);
            try {
                preflight(archive);
                if (shouldReject) throw new AssertionError("expected structural rejection but accepted: " + id);
                deferred++;
                System.out.println("PASS ZIP-STRUCTURE-DEFERRED " + id + " (" + expected + ")");
            } catch (Reject rejected) {
                if (!shouldReject) throw new AssertionError("rejected too early: " + id + " " + rejected.code + " " + rejected.getMessage());
                if (!expectedCode.equals(rejected.code))
                    throw new AssertionError("wrong structural diagnostic for " + id + ": got " + rejected.code + ", expected " + expectedCode, rejected);
                early++;
                System.out.println("PASS ZIP-STRUCTURE-REJECT " + id + " [" + rejected.code + "]");
            } catch (IOException libraryFailure) {
                if (!"LIBRARY_REJECTED".equals(expectedCode))
                    throw new AssertionError("unexpected ZIP library I/O rejection for " + id + "; expected " + expectedCode, libraryFailure);
                early++;
                System.out.println("PASS ZIP-STRUCTURE-REJECT " + id + " [LIBRARY_REJECTED]");
            }
        }
        System.out.println("Commons Compress: 1.28.0");
        System.out.println("Structural rejections: " + early + "; deferred to later package stages: " + deferred);
        System.out.println("RESULT: PASS; structural profile proof only. No extraction, signature verification, plugin execution or Android runtime.");
    }

    private static void preflight(Path file) throws Exception {
        long length = Files.size(file);
        if (length > MAX_ARCHIVE) reject("ARCHIVE_TOO_LARGE", "archive exceeds compressed size limit");
        Eocd eocd = inspectEocd(file, length);
        List<Range> ranges = new ArrayList<>();
        Set<String> names = new HashSet<>();
        Set<String> folded = new HashSet<>();
        Set<String> normalized = new HashSet<>();
        List<String> payloadNames = new ArrayList<>();
        int count = 0;

        try (ZipFile zip = new ZipFile(file.toFile());
             RandomAccessFile raf = new RandomAccessFile(file.toFile(), "r")) {
            Enumeration<ZipArchiveEntry> entries = zip.getEntries();
            while (entries.hasMoreElements()) {
                ZipArchiveEntry entry = entries.nextElement();
                count++;
                if (count > MAX_ENTRIES) reject("ENTRY_COUNT_LIMIT", "too many entries");
                byte[] raw = entry.getRawName();
                if (raw == null || raw.length == 0 || raw.length > 240) reject("INVALID_PATH", "missing or oversized raw name");
                String name = decodeUtf8(raw);
                if (entry.isDirectory() || name.endsWith("/"))
                    reject("DIRECTORY_ENTRY", "directory entries are not permitted");
                validatePath(name, raw);
                if (!names.add(name)) reject("DUPLICATE_PATH", "duplicate entry name");
                String fold = name.toLowerCase(Locale.ROOT);
                if (!folded.add(fold)) reject("PATH_CASE_COLLISION", "case-fold path collision");
                String nfc = Normalizer.normalize(name, Normalizer.Form.NFC).toLowerCase(Locale.ROOT);
                if (!normalized.add(nfc)) reject("PATH_NORMALIZATION_COLLISION", "normalization collision");
                if (entry.getDiskNumberStart() != 0) reject("MULTI_DISK", "entry starts on another disk");
                if (entry.getMethod() != 0 && entry.getMethod() != 8) reject("UNSUPPORTED_COMPRESSION", "only STORED and DEFLATED are allowed");
                int flags = entry.getRawFlag();
                if ((flags & 0x0001) != 0) reject("ENCRYPTED_ENTRY", "encrypted entries are not allowed");
                if ((flags & ~0x0800) != 0) reject("UNSUPPORTED_FLAGS", "unsupported general-purpose flags");
                if (entry.getComment() != null && !entry.getComment().isEmpty()) reject("ENTRY_COMMENT", "entry comments are not allowed");
                byte[] centralExtra = entry.getCentralDirectoryExtra();
                if (centralExtra != null && centralExtra.length != 0) reject("EXTRA_FIELD", "central extra fields are not allowed");
                if (entry.getPlatform() == 3) {
                    int mode = entry.getUnixMode();
                    int type = mode & 0170000;
                    if (type != 0100000) reject("SPECIAL_FILE", "only regular Unix files are allowed");
                }
                if (name.startsWith("plugin/")) payloadNames.add(name);
                else if (!ROOT.contains(name)) reject("UNEXPECTED_ROOT_ENTRY", "unexpected root entry");
                checkLocalHeader(raf, entry, raw, eocd, ranges);
            }
            if (count != eocd.entries) reject("ENTRY_COUNT_MISMATCH", "EOCD and central directory entry counts differ");
        }

        for (String fileName : payloadNames) {
            String prefix = fileName + "/";
            for (String other : payloadNames) {
                if (other.startsWith(prefix)) reject("FILE_DIRECTORY_COLLISION", "a file is also used as a directory");
            }
        }
        Collections.sort(ranges, (a,b) -> Long.compare(a.start(), b.start()));
        long expectedOffset = 0;
        for (Range range : ranges) {
            if (range.start() < expectedOffset) reject("OVERLAPPING_RANGES", "local entry ranges overlap");
            if (range.start() > expectedOffset) reject("UNREFERENCED_ARCHIVE_BYTES", "preamble or gap between local entry records");
            expectedOffset = range.end();
        }
        if (expectedOffset != eocd.centralOffset())
            reject("UNREFERENCED_ARCHIVE_BYTES", "unreferenced bytes remain before the central directory");
    }

    private static Eocd inspectEocd(Path file, long length) throws Exception {
        if (length < 22) reject("TRUNCATED_EOCD", "archive is shorter than EOCD");
        try (RandomAccessFile raf = new RandomAccessFile(file.toFile(), "r")) {
            int tailLength = (int)Math.min(length, 65557);
            byte[] tail = new byte[tailLength];
            raf.seek(length - tailLength);
            raf.readFully(tail);
            int found = -1;
            for (int i = tail.length - 22; i >= 0; i--) {
                if (u32(tail, i) == 0x06054b50L) {
                    int comment = u16(tail, i + 20);
                    if (i + 22 + comment == tail.length) { found = i; break; }
                }
            }
            if (found < 0) reject("TRUNCATED_OR_TRAILING_DATA", "EOCD missing, truncated or not at archive end");
            long eocdOffset = length - tailLength + found;
            int commentLength = u16(tail, found + 20);
            if (commentLength != 0) reject("ARCHIVE_COMMENT", "archive comments are not allowed");
            int disk = u16(tail, found + 4);
            int cdDisk = u16(tail, found + 6);
            int diskEntries = u16(tail, found + 8);
            int totalEntries = u16(tail, found + 10);
            long cdSize = u32(tail, found + 12);
            long cdOffset = u32(tail, found + 16);
            if (disk != 0 || cdDisk != 0 || diskEntries != totalEntries) reject("MULTI_DISK", "multi-disk archives are not allowed");
            if (diskEntries == 0xffff || totalEntries == 0xffff || cdSize == 0xffffffffL || cdOffset == 0xffffffffL)
                reject("ZIP64_NOT_ALLOWED", "ZIP64 archives are not permitted in v1");
            if (cdSize > MAX_CENTRAL) reject("CENTRAL_DIRECTORY_TOO_LARGE", "central directory exceeds limit");
            if (cdOffset + cdSize != eocdOffset || cdOffset < 0 || cdOffset > length)
                reject("CENTRAL_DIRECTORY_BOUNDS", "central directory is out of bounds or not contiguous with EOCD");
            if (eocdOffset >= 20 && u32(readAt(raf, eocdOffset - 20, 4), 0) == 0x07064b50L)
                reject("ZIP64_NOT_ALLOWED", "ZIP64 locator present");
            return new Eocd(eocdOffset, cdOffset, cdSize, totalEntries);
        }
    }

    private static void checkLocalHeader(RandomAccessFile raf, ZipArchiveEntry entry, byte[] centralName,
                                         Eocd eocd, List<Range> ranges) throws Exception {
        long offset = entry.getLocalHeaderOffset();
        if (offset < 0 || offset + 30 > eocd.centralOffset()) reject("LOCAL_HEADER_BOUNDS", "local header outside data region");
        raf.seek(offset);
        byte[] header = new byte[30];
        raf.readFully(header);
        if (u32(header,0) != 0x04034b50L) reject("LOCAL_HEADER_SIGNATURE", "invalid local header signature");
        int flags = u16(header,6);
        int method = u16(header,8);
        long crc = u32(header,14);
        long compressed = u32(header,18);
        long size = u32(header,22);
        int nameLength = u16(header,26);
        int extraLength = u16(header,28);
        if (extraLength != 0) reject("LOCAL_EXTRA_FIELD", "local extra fields are not allowed");
        byte[] localName = new byte[nameLength];
        raf.readFully(localName);
        if (!java.util.Arrays.equals(localName, centralName)) reject("LOCAL_CENTRAL_NAME_MISMATCH", "local and central names differ");
        if (flags != entry.getRawFlag() || method != entry.getMethod()) reject("LOCAL_CENTRAL_HEADER_MISMATCH", "local flags or method differ");
        if (crc != entry.getCrc() || compressed != entry.getCompressedSize() || size != entry.getSize())
            reject("LOCAL_CENTRAL_SIZE_MISMATCH", "local CRC/size differs from central directory");
        long dataOffset = offset + 30L + nameLength + extraLength;
        if (entry.getDataOffset() != dataOffset) reject("DATA_OFFSET_MISMATCH", "library and raw local-header data offsets differ");
        long end = dataOffset + compressed;
        if (end < dataOffset || end > eocd.centralOffset()) reject("ENTRY_DATA_BOUNDS", "entry data outside archive payload region");
        ranges.add(new Range(offset,end,entry.getName()));
    }

    private static String decodeUtf8(byte[] raw) throws Reject {
        try {
            return StandardCharsets.UTF_8.newDecoder()
                .onMalformedInput(CodingErrorAction.REPORT)
                .onUnmappableCharacter(CodingErrorAction.REPORT)
                .decode(ByteBuffer.wrap(raw)).toString();
        } catch (CharacterCodingException ex) {
            throw new Reject("INVALID_UTF8", "entry name is not valid UTF-8");
        }
    }

    private static void validatePath(String name, byte[] raw) throws Reject {
        for (byte b : raw) if ((b & 0xff) > 0x7f) reject("NON_ASCII_PATH", "only ASCII entry paths are allowed");
        if (name.indexOf('\0') >= 0 || name.indexOf('\\') >= 0 || name.startsWith("/") ||
            name.matches("^[A-Za-z]:.*") || name.indexOf(':') >= 0)
            reject("UNSAFE_PATH", "absolute, drive, NUL, backslash or colon path");
        if (!ROOT.contains(name) && !name.startsWith("plugin/")) reject("UNSAFE_PATH", "entry outside allowed package roots");
        String[] parts = name.split("/", -1);
        for (String part : parts) {
            if (part.isEmpty() || part.equals(".") || part.equals("..")) reject("UNSAFE_PATH", "empty or dot path segment");
            if (part.endsWith(".") || part.endsWith(" ")) reject("UNSAFE_PATH", "trailing dot or space");
            if (RESERVED.matcher(part).matches()) reject("RESERVED_NAME", "reserved device path segment");
        }
    }

    private static byte[] readAt(RandomAccessFile raf, long offset, int length) throws IOException {
        byte[] out = new byte[length]; raf.seek(offset); raf.readFully(out); return out;
    }
    private static int u16(byte[] b, int p) {
        return (b[p] & 0xff) | ((b[p+1] & 0xff) << 8);
    }
    private static long u32(byte[] b, int p) {
        return ((long)b[p] & 0xff) | (((long)b[p+1] & 0xff) << 8) |
               (((long)b[p+2] & 0xff) << 16) | (((long)b[p+3] & 0xff) << 24);
    }
    private static void reject(String code, String message) throws Reject {
        throw new Reject(code,message);
    }
}
