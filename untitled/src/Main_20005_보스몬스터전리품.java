import java.io.*;
import java.util.*;

public class Main_20005_보스몬스터전리품 {

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        BufferedWriter bw = new BufferedWriter(new OutputStreamWriter(System.out));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int m = Integer.parseInt(st.nextToken());
        int n = Integer.parseInt(st.nextToken());
        int p = Integer.parseInt(st.nextToken());
        Map<Character, Player> players = new HashMap<>();
        char[][] map = new char[m][n];
        Boss boss = new Boss();
        for (int i = 0; i < m; i++) {
            String str = br.readLine();
            for (int j = 0; j < n; j++) {
                map[i][j] = str.charAt(j);
                if (map[i][j] >= 'a' && map[i][j] <= 'z') {
                    Player player = new Player(map[i][j]);
                    player.x = i;
                    player.y = j;
                    players.put(map[i][j], player);
                } else if (map[i][j] == 'B') {
                    boss.x = i;
                    boss.y = j;
                }
            }
        }
        for (int i = 0; i < p; i++) {
            st = new StringTokenizer(br.readLine());
            Player player = players.get(st.nextToken().charAt(0));
            player.dps = Integer.parseInt(st.nextToken());
        }
        int hp = Integer.parseInt(br.readLine());
        int result = count(map, players, boss, hp);
        bw.write(String.valueOf(result));
        bw.close();
        br.close();
    }

    static int count(char[][] map, Map<Character, Player> players, Boss boss, int hp) {
        PriorityQueue<Player> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a.move));
        findPlayersMove(map, players, boss, pq);
        return findPossiblePlayers(hp, pq);
    }

    static void findPlayersMove(char[][] map, Map<Character, Player> players, Boss boss, PriorityQueue<Player> pq) {
        int m = map.length;
        int n = map[0].length;
        int p = players.size();
        int[] dx = {0, 0, 1, -1};
        int[] dy = {1, -1, 0, 0};
        Queue<Position> queue = new ArrayDeque<>();
        queue.offer(new Position(boss.x, boss.y, 0));
        boolean[][] isVisited = new boolean[m][n];
        isVisited[boss.x][boss.y] = true;
        int count = 0;
        while (!queue.isEmpty()) {
            Position position = queue.poll();
            for (int i = 0; i < 4; i++) {
                int nx = position.x + dx[i];
                int ny = position.y + dy[i];
                if (nx < 0 || ny < 0 || nx >= m || ny >= n || isVisited[nx][ny] || map[nx][ny] == 'X') continue;
                if (map[nx][ny] >= 'a' && map[nx][ny] <= 'z') {
                    Player player = players.get(map[nx][ny]);
                    player.move = position.move + 1;
                    pq.offer(player);
                    count++;
                    if (count >= p) return;
                }
                isVisited[nx][ny] = true;
                queue.offer(new Position(nx, ny, position.move + 1));
            }
        }

    }

    static int findPossiblePlayers(int hp, PriorityQueue<Player> pq) {
        int count = 0;
        int dps = 0;
        int turn;
        int nextTurn = 0;
        while (hp > 0) {
            while (!pq.isEmpty() && pq.peek().move == nextTurn) {
                dps += pq.poll().dps;
                count++;
            }
            turn = nextTurn;
            if (pq.isEmpty()) break;
            nextTurn = pq.peek().move;
            hp -= dps * (nextTurn - turn);
        }
        return count;
    }

    static class Boss {
        int x;
        int y;
    }

    static class Player {
        char id;
        int dps;
        int x;
        int y;
        int move;

        Player(char id) {
            this.id = id;
        }
    }

    static class Position {
        int x;
        int y;
        int move;

        Position(int x, int y, int move) {
            this.x = x;
            this.y = y;
            this.move = move;
        }
    }
}