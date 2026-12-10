import java.io.*;
import java.util.*;

public class Main_25368_사과를더많이먹자 {
    static boolean[][] isVisited = new boolean[5][5];
    static int[][] map = new int[5][5];
    static int[] dx = {1, -1, 0, 0};
    static int[] dy = {0, 0, 1, -1};

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        BufferedWriter bw = new BufferedWriter(new OutputStreamWriter(System.out));
        StringTokenizer st;
        for (int i = 0; i < 5; i++) {
            st = new StringTokenizer(br.readLine());
            for (int j = 0; j < 5; j++) {
                map[i][j] = Integer.parseInt(st.nextToken());
            }
        }
        st = new StringTokenizer(br.readLine());
        Player p1 = new Player(Integer.parseInt(st.nextToken()), Integer.parseInt(st.nextToken()));
        Player p2 = new Player(Integer.parseInt(st.nextToken()), Integer.parseInt(st.nextToken()));
        isVisited[p1.x][p1.y] = true;
        isVisited[p2.x][p2.y] = true;
        bw.write(String.valueOf(play(false, p1, p2) > 0 ? 1 : 0));
        bw.close();
        br.close();
    }

    static int play(boolean flag, Player p1, Player p2) {
        Player player;
        int result;
        if (flag) {
            player = p2;
            result = Integer.MAX_VALUE;
        } else {
            player = p1;
            result = Integer.MIN_VALUE;
        }
        if (!p1.canMove && !p2.canMove) {
            return p1.score - p2.score;
        }

        boolean move = false;
        for (int i = 0; i < 4; i++) {
            int nx = player.x + dx[i];
            int ny = player.y + dy[i];
            if (nx < 0 || ny < 0 || nx >= 5 || ny >= 5 || isVisited[nx][ny] || map[nx][ny] == -1) continue;
            move = true;
            player.x = nx;
            player.y = ny;
            player.score += map[nx][ny];
            isVisited[nx][ny] = true;
            if (flag) {
                result = Math.min(play(false, p1, p2), result);
            } else {
                result = Math.max(play(true, p1, p2), result);
            }
            player.x -= dx[i];
            player.y -= dy[i];
            player.score -= map[nx][ny];
            isVisited[nx][ny] = false;
        }
        if (!move) {
            boolean canMove = player.canMove;
            player.canMove = false;
            if (flag) {
                result = Math.min(play(false, p1, p2), result);
            } else {
                result = Math.max(play(true, p1, p2), result);
            }
            player.canMove = canMove;
        }
        return result;
    }

    static class Player {
        int x;
        int y;
        int score;
        boolean canMove = true;

        Player(int x, int y) {
            this.x = x;
            this.y = y;
        }
    }
}