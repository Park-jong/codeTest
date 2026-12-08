import java.io.*;
import java.util.*;

public class Main_1956_운동 {
    static final int MAX_VALUE = Integer.MAX_VALUE >> 1;

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        BufferedWriter bw = new BufferedWriter(new OutputStreamWriter(System.out));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int v = Integer.parseInt(st.nextToken());
        int e = Integer.parseInt(st.nextToken());
        int[][] distance = new int[v + 1][v + 1];
        for (int i = 0; i <= v; i++) {
            Arrays.fill(distance[i], MAX_VALUE);
        }
        for (int i = 0; i < e; i++) {
            st = new StringTokenizer(br.readLine());
            int a = Integer.parseInt(st.nextToken());
            int b = Integer.parseInt(st.nextToken());
            int c = Integer.parseInt(st.nextToken());
            distance[a][b] = c;
        }
        bw.write(String.valueOf(findCycle(v, distance)));
        bw.close();
        br.close();
    }

    static int findCycle(int v, int[][] distance) {
        for (int i = 1; i <= v; i++) {
            for (int j = 1; j <= v; j++) {
                if (i == j) continue;
                for (int k = 1; k <= v; k++) {
                    if (i == k) continue;
                    distance[j][k] = Math.min(distance[j][k], distance[j][i] + distance[i][k]);
                }
            }
        }
        int result = MAX_VALUE;
        for (int i = 1; i <= v; i++) {
            result = Math.min(result, distance[i][i]);
        }
        return result == MAX_VALUE ? -1 : result;
    }
}