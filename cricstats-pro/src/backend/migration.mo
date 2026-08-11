import Map "mo:core/Map";

module {
  // Old types (from previous stable snapshot)
  type OldPlayerRole = { #allrounder; #batsman; #bowler; #wicketKeeper; #captain };

  type OldBowlingStyle = {
    #fastBowler;
    #leftArmFast;
    #leftArmSpin;
    #legSpinner;
    #mediumPacer;
    #offSpinner;
  };

  type OldPlayer = {
    id : Nat;
    name : Text;
    role : OldPlayerRole;
    teamId : Nat;
    bowling_style : ?OldBowlingStyle;
  };

  type OldBallOutcome = { #noball; #runs : Nat; #wicket; #wide };

  type OldBallRecord = {
    ballNumber : Nat;
    batsmanId : Nat;
    bowlerId : Nat;
    innings : Nat;
    matchId : Nat;
    outcome : OldBallOutcome;
    over : Nat;
  };

  type OldMatchFormat = { #odi; #t20; #test };
  type OldMatchStatus = { #completed; #live; #upcoming };

  type OldCricketMatch = {
    date : Text;
    format : OldMatchFormat;
    id : Nat;
    status : OldMatchStatus;
    team1Id : Nat;
    team2Id : Nat;
  };

  type OldTeam = { id : Nat; name : Text; playerIds : [Nat] };
  type OldUserProfile = { name : Text };
  type OldUserRole = { #admin; #guest; #user };

  // New types (match current actor definitions)
  type NewPlayerRole = {
    #batsman;
    #bowler;
    #allrounder;
    #wicketKeeper;
    #captain;
  };

  type NewBowlingStyle = {
    #fastBowler;
    #leftArmFast;
    #leftArmSpin;
    #legSpinner;
    #mediumPacer;
    #offSpinner;
  };

  type NewPlayerStatus = { #active; #inactive };

  type NewPlayer = {
    id : Nat;
    name : Text;
    role : NewPlayerRole;
    teamId : Nat;
    bowling_style : ?NewBowlingStyle;
    player_status : NewPlayerStatus;
  };

  type AccessControlState = {
    var adminAssigned : Bool;
    userRoles : Map.Map<Principal, OldUserRole>;
  };

  type OldActor = {
    accessControlState : AccessControlState;
    balls : Map.Map<Nat, [OldBallRecord]>;
    matches : Map.Map<Nat, OldCricketMatch>;
    var nextMatchId : Nat;
    var nextPlayerId : Nat;
    var nextTeamId : Nat;
    players : Map.Map<Nat, OldPlayer>;
    teams : Map.Map<Nat, OldTeam>;
    userProfiles : Map.Map<Principal, OldUserProfile>;
  };

  type NewActor = {
    accessControlState : AccessControlState;
    balls : Map.Map<Nat, [OldBallRecord]>;
    matches : Map.Map<Nat, OldCricketMatch>;
    var nextMatchId : Nat;
    var nextPlayerId : Nat;
    var nextTeamId : Nat;
    players : Map.Map<Nat, NewPlayer>;
    teams : Map.Map<Nat, OldTeam>;
    userProfiles : Map.Map<Principal, OldUserProfile>;
  };

  func migrateRole(old : OldPlayerRole) : NewPlayerRole {
    switch (old) {
      case (#batsman) { #batsman };
      case (#bowler) { #bowler };
      case (#allrounder) { #allrounder };
      case (#wicketKeeper) { #wicketKeeper };
      case (#captain) { #captain };
    };
  };

  func migrateBowlingStyle(old : ?OldBowlingStyle) : ?NewBowlingStyle {
    switch (old) {
      case (null) { null };
      case (?s) {
        ?(
          switch (s) {
            case (#fastBowler) { #fastBowler };
            case (#leftArmFast) { #leftArmFast };
            case (#leftArmSpin) { #leftArmSpin };
            case (#legSpinner) { #legSpinner };
            case (#mediumPacer) { #mediumPacer };
            case (#offSpinner) { #offSpinner };
          }
        );
      };
    };
  };

  public func run(old : OldActor) : NewActor {
    let players = old.players.map<Nat, OldPlayer, NewPlayer>(
      func(_id, p) {
        {
          id = p.id;
          name = p.name;
          role = migrateRole(p.role);
          teamId = p.teamId;
          bowling_style = migrateBowlingStyle(p.bowling_style);
          player_status = #active;
        };
      }
    );
    {
      accessControlState = old.accessControlState;
      balls = old.balls;
      matches = old.matches;
      var nextMatchId = old.nextMatchId;
      var nextPlayerId = old.nextPlayerId;
      var nextTeamId = old.nextTeamId;
      players;
      teams = old.teams;
      userProfiles = old.userProfiles;
    };
  };
};
