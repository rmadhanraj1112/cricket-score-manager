import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Player {
    id: bigint;
    player_status: PlayerStatus;
    name: string;
    role: PlayerRole;
    bowling_style?: BowlingStyle;
    teamId: bigint;
}
export interface BallRecord {
    ballNumber: bigint;
    batsmanId: bigint;
    over: bigint;
    matchId: bigint;
    innings: bigint;
    outcome: BallOutcome;
    bowlerId: bigint;
}
export interface CricketMatch {
    id: bigint;
    status: MatchStatus;
    date: string;
    team1Id: bigint;
    team2Id: bigint;
    format: MatchFormat;
}
export type BallOutcome = {
    __kind__: "noball";
    noball: null;
} | {
    __kind__: "wicket";
    wicket: null;
} | {
    __kind__: "runs";
    runs: bigint;
} | {
    __kind__: "wide";
    wide: null;
};
export interface UserProfile {
    name: string;
}
export interface Team {
    id: bigint;
    playerIds: Array<bigint>;
    name: string;
}
export enum BowlingStyle {
    offSpinner = "offSpinner",
    leftArmFast = "leftArmFast",
    leftArmSpin = "leftArmSpin",
    legSpinner = "legSpinner",
    mediumPacer = "mediumPacer",
    fastBowler = "fastBowler"
}
export enum MatchFormat {
    odi = "odi",
    t20 = "t20",
    test = "test"
}
export enum MatchStatus {
    upcoming = "upcoming",
    live = "live",
    completed = "completed"
}
export enum PlayerRole {
    bowler = "bowler",
    allrounder = "allrounder",
    captain = "captain",
    wicketKeeper = "wicketKeeper",
    batsman = "batsman"
}
export enum PlayerStatus {
    active = "active",
    inactive = "inactive"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addBallRecord(matchId: bigint, ball: BallRecord): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createMatch(team1Id: bigint, team2Id: bigint, format: MatchFormat, date: string): Promise<bigint>;
    createPlayer(name: string, role: PlayerRole, teamId: bigint, bowling_style: BowlingStyle | null): Promise<bigint>;
    createTeam(name: string): Promise<bigint>;
    deletePlayer(playerId: bigint): Promise<void>;
    deleteTeam(teamId: bigint): Promise<void>;
    getAllMatches(): Promise<Array<CricketMatch>>;
    getAllPlayers(): Promise<Array<Player>>;
    getAllTeams(): Promise<Array<Team>>;
    getBallsForMatch(matchId: bigint): Promise<Array<BallRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPlayer(playerId: bigint): Promise<Player | null>;
    getPlayerStats(playerId: bigint): Promise<{
        totalRuns: bigint;
        wickets: bigint;
        strikeRate: bigint;
        ballsFaced: bigint;
        runsConceded: bigint;
    }>;
    getTeam(teamId: bigint): Promise<Team | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updatePlayer(playerId: bigint, name: string, role: PlayerRole, bowling_style: BowlingStyle | null, player_status: PlayerStatus | null): Promise<void>;
    updateTeam(teamId: bigint, name: string): Promise<void>;
}
