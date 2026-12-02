import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.zip.CRC32;
import java.util.zip.Deflater;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import java.util.zip.ZipOutputStream;

/**
 * Rebuild an APK zip: drop META-INF signatures, store .so/.arsc/.png uncompressed,
 * deflate everything else. No external zip binary required.
 */
public final class FixApkZip {
    private static final class Item {
        final String name;
        final byte[] data;
        final boolean store;

        Item(String name, byte[] data, boolean store) {
            this.name = name;
            this.data = data;
            this.store = store;
        }
    }

    public static void main(String[] args) throws Exception {
        if (args.length != 2) {
            System.err.println("Usage: FixApkZip <input.apk> <output.apk>");
            System.exit(2);
        }
        Path in = Path.of(args[0]);
        Path out = Path.of(args[1]);
        List<Item> items = new ArrayList<>();
        try (InputStream fis = Files.newInputStream(in);
             ZipInputStream zin = new ZipInputStream(fis)) {
            ZipEntry e;
            while ((e = zin.getNextEntry()) != null) {
                if (e.isDirectory()) {
                    continue;
                }
                String name = e.getName();
                if (name.startsWith("META-INF/")) {
                    continue;
                }
                byte[] data = readAll(zin);
                boolean store = name.endsWith(".so") || name.endsWith(".arsc") || name.endsWith(".png");
                items.add(new Item(name, data, store));
            }
        }
        items.sort(Comparator.comparing(i -> i.name));
        try (OutputStream fos = Files.newOutputStream(out);
             ZipOutputStream zout = new ZipOutputStream(fos)) {
            zout.setLevel(Deflater.BEST_COMPRESSION);
            for (Item item : items) {
                ZipEntry outEntry = new ZipEntry(item.name);
                outEntry.setMethod(item.store ? ZipEntry.STORED : ZipEntry.DEFLATED);
                if (item.store) {
                    outEntry.setSize(item.data.length);
                    outEntry.setCompressedSize(item.data.length);
                    CRC32 crc = new CRC32();
                    crc.update(item.data);
                    outEntry.setCrc(crc.getValue());
                }
                zout.putNextEntry(outEntry);
                zout.write(item.data);
                zout.closeEntry();
            }
        }
        System.out.println("repacked " + out + " (" + Files.size(out) + " bytes, " + items.size() + " entries)");
    }

    private static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        byte[] tmp = new byte[8192];
        int n;
        while ((n = in.read(tmp)) >= 0) {
            buf.write(tmp, 0, n);
        }
        return buf.toByteArray();
    }
}
