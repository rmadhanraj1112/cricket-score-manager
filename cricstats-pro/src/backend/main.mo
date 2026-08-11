import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import Migration "migration";



(with migration = Migration.run)
actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in");
    };
    userProfiles.add(caller, profile);
  };

  // Cricket System Types
  type PlayerRole = {
    #batsman;
    #bowler;
    #allrounder;
    #wicketKeeper;
    #captain;
  };

  public type BowlingStyle = {
    #legSpinner;
    #offSpinner;
    #fastBowler;
    #mediumPacer;
    #leftArmSpin;
    #leftArmFast;
  };

  public type PlayerStatus = {
    #active;
    #inactive;
  };

  public type Player = {
    id : Nat;
    name : Text;
    role : PlayerRole;
    teamId : Nat;
    bowling_style : ?BowlingStyle;
    player_status : PlayerStatus;
  };

  public type Team = {
    id : Nat;
    name : Text;
    playerIds : [Nat];
  };

  public type MatchFormat = {
    #t20;
    #odi;
    #test;
    #over18;
  };

  public type MatchStatus = {
    #upcoming;
    #live;
    #completed;
  };

  public type CricketMatch = {
    id : Nat;
    team1Id : Nat;
    team2Id : Nat;
    format : MatchFormat;
    status : MatchStatus;
    date : Text;
  };

  public type BallOutcome = {
    #runs : Nat;
    #wide;
    #noball;
    #wicket;
    #lbw;
  };

  public type BallRecord = {
    matchId : Nat;
    innings : Nat;
    over : Nat;
    ballNumber : Nat;
    batsmanId : Nat;
    bowlerId : Nat;
    outcome : BallOutcome;
  };

  var nextPlayerId = 1;
  var nextTeamId = 1;
  var nextMatchId = 1;

  let players = Map.empty<Nat, Player>();
  let teams = Map.empty<Nat, Team>();
  let matches = Map.empty<Nat, CricketMatch>();
  let balls = Map.empty<Nat, [BallRecord]>();

  // Team Management
  public shared func createTeam(name : Text) : async Nat {
    if (name == "") { Runtime.trap("Team name cannot be empty") };
    let teamId = nextTeamId;
    let newTeam : Team = {
      id = teamId;
      name;
      playerIds = [];
    };
    teams.add(teamId, newTeam);
    nextTeamId += 1;
    teamId;
  };

  public shared func updateTeam(teamId : Nat, name : Text) : async () {
    if (name == "") { Runtime.trap("Team name cannot be empty") };
    let team = switch (teams.get(teamId)) {
      case (?t) { t };
      case (null) { Runtime.trap("Team does not exist") };
    };
    teams.add(teamId, { team with name });
  };

  public shared func deleteTeam(teamId : Nat) : async () {
    if (not teams.containsKey(teamId)) { Runtime.trap("Team does not exist") };
    teams.remove(teamId);
  };

  public query func getTeam(teamId : Nat) : async ?Team {
    teams.get(teamId);
  };

  public query func getAllTeams() : async [Team] {
    teams.values().toArray();
  };

  // Player Management
  public shared func createPlayer(name : Text, role : PlayerRole, teamId : Nat, bowling_style : ?BowlingStyle) : async Nat {
    if (name == "") { Runtime.trap("Player name cannot be empty") };
    if (not teams.containsKey(teamId)) { Runtime.trap("Team does not exist") };
    let playerId = nextPlayerId;
    let newPlayer : Player = {
      id = playerId;
      name;
      role;
      teamId;
      bowling_style;
      player_status = #active;
    };
    players.add(playerId, newPlayer);

    let team = switch (teams.get(teamId)) {
      case (?t) { t };
      case (null) { Runtime.trap("Team does not exist") };
    };
    teams.add(teamId, { team with playerIds = team.playerIds.concat([playerId]) });

    nextPlayerId += 1;
    playerId;
  };

  public shared func updatePlayer(playerId : Nat, name : Text, role : PlayerRole, bowling_style : ?BowlingStyle, player_status : ?PlayerStatus) : async () {
    let player = switch (players.get(playerId)) {
      case (?p) { p };
      case (null) { Runtime.trap("Player does not exist") };
    };
    let newStatus = switch (player_status) {
      case (?s) { s };
      case (null) { player.player_status };
    };
    players.add(playerId, { player with name; role; bowling_style; player_status = newStatus });
  };

  public shared func deletePlayer(playerId : Nat) : async () {
    let player = switch (players.get(playerId)) {
      case (?p) { p };
      case (null) { Runtime.trap("Player does not exist") };
    };
    // Remove from team
    switch (teams.get(player.teamId)) {
      case (?team) {
        let updatedIds = team.playerIds.filter(func(id) { id != playerId });
        teams.add(player.teamId, { team with playerIds = updatedIds });
      };
      case (null) {};
    };
    players.remove(playerId);
  };

  public query func getPlayer(playerId : Nat) : async ?Player {
    players.get(playerId);
  };

  public query func getAllPlayers() : async [Player] {
    players.values().toArray();
  };

  // Match Management
  public shared func createMatch(team1Id : Nat, team2Id : Nat, format : MatchFormat, date : Text) : async Nat {
    if (not teams.containsKey(team1Id) or not teams.containsKey(team2Id)) {
      Runtime.trap("One or both teams do not exist");
    };
    let matchId = nextMatchId;
    let newMatch : CricketMatch = {
      id = matchId;
      team1Id;
      team2Id;
      format;
      status = #upcoming;
      date;
    };
    matches.add(matchId, newMatch);
    nextMatchId += 1;
    matchId;
  };

  public query func getAllMatches() : async [CricketMatch] {
    matches.values().toArray();
  };

  // Ball-by-ball Scoring
  public shared func addBallRecord(matchId : Nat, ball : BallRecord) : async () {
    if (not matches.containsKey(matchId)) { Runtime.trap("Match does not exist") };
    let existingBalls = switch (balls.get(matchId)) {
      case (null) { [] };
      case (?b) { b };
    };
    balls.add(matchId, existingBalls.concat([ball]));
  };

  public query func getBallsForMatch(matchId : Nat) : async [BallRecord] {
    switch (balls.get(matchId)) {
      case (null) { [] };
      case (?b) { b };
    };
  };

  // Player Stats
  public query func getPlayerStats(playerId : Nat) : async {
    totalRuns : Nat;
    ballsFaced : Nat;
    strikeRate : Nat;
    wickets : Nat;
    runsConceded : Nat;
  } {
    var totalRuns = 0;
    var ballsFaced = 0;
    var wickets = 0;
    var runsConceded = 0;

    for ((_, matchBalls) in balls.entries()) {
      for (b in matchBalls.values()) {
        if (b.batsmanId == playerId) {
          switch (b.outcome) {
            case (#runs(r)) { totalRuns += r; ballsFaced += 1 };
            case (#wicket) { ballsFaced += 1 };
            case (#wide) {};
            case (#noball) {};
          };
        };
        if (b.bowlerId == playerId) {
          switch (b.outcome) {
            case (#runs(r)) { runsConceded += r };
            case (#wicket) { wickets += 1 };
            case (#wide) { runsConceded += 1 };
            case (#noball) { runsConceded += 1 };
          };
        };
      };
    };

    let strikeRate = if (ballsFaced == 0) { 0 } else { (totalRuns * 100) / ballsFaced };
    { totalRuns; ballsFaced; strikeRate; wickets; runsConceded };
  };
};
