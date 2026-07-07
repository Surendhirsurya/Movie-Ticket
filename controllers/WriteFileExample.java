import java.io.FileWriter;
import java.io.IOException;

public class WriteFileExample {
   public static void main(String[] args) throws IOException {
        FileWriter writer = new FileWriter("demo.txt");

        writer.write("Line 1\n");
        writer.write("Line 2\n");
        writer.write("Line 3\n");

        // Abruptly terminate the JVM without closing the file
        Runtime.getRuntime().halt(1);
    }
}