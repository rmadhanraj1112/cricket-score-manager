import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  CircleDot,
  Compass,
  Download,
  Eye,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Maximize2,
  Pencil,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Shield,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
  Upload,
  Users,
  Video,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import env from "../env.json";
import { ThreeDrsCanvas } from "./ThreeDrsCanvas";
import type { backendInterface } from "./backend";
import type { BallRecord, CricketMatch, Player, Team } from "./backend";
import {
  type BowlingStyle,
  MatchFormat,
  MatchStatus,
  PlayerRole,
  PlayerStatus,
} from "./backend";
import { useActor } from "./hooks/useActor";

// ─── Types ───────────────────────────────────────────────────────────────────
type Page =
  | "dashboard"
  | "teams"
  | "players"
  | "matches"
  | "live"
  | "stats"
  | "hawkeye"
  | "analytics360";

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getBallRuns(outcome: BallRecord["outcome"]): number {
  if (outcome.__kind__ === "runs") return Number(outcome.runs);
  if (outcome.__kind__ === "wide") return 1;
  if (outcome.__kind__ === "noball") return 1;
  return 0;
}

function isLegalDelivery(outcome: BallRecord["outcome"]): boolean {
  return (
    outcome.__kind__ === "runs" ||
    outcome.__kind__ === "wicket" ||
    outcome.__kind__ === "lbw"
  );
}

function isWicketOutcome(outcome: BallRecord["outcome"]): boolean {
  return outcome.__kind__ === "wicket" || outcome.__kind__ === "lbw";
}

function formatOverDisplay(balls: number): string {
  const overs = Math.floor(balls / 6);
  const rem = balls % 6;
  return rem === 0 ? `${overs}.0` : `${overs}.${rem}`;
}

// ─── Bowling Style Helper ────────────────────────────────────────────────────
const BOWLING_STYLE_OPTIONS = [
  { value: "legSpinner", label: "Leg Spinner" },
  { value: "offSpinner", label: "Off Spinner" },
  { value: "fastBowler", label: "Fast Bowler" },
  { value: "mediumPacer", label: "Medium Pacer" },
  { value: "leftArmSpin", label: "Left Arm Spin" },
  { value: "leftArmFast", label: "Left Arm Fast" },
];

function bowlingStyleLabel(style?: string | null): string {
  if (!style) return "-";
  const found = BOWLING_STYLE_OPTIONS.find((o) => o.value === style);
  return found ? found.label : style;
}

function exportToCsv(headers: string[], rows: string[][], filename: string) {
  const csvContent = [headers, ...rows]
    .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Login Page ───────────────────────────────────────────────────────────────
function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setTimeout(() => {
      if (username === "admin" && password === "cricket2024") {
        onLogin();
      } else {
        setError("Invalid credentials. Please try again.");
      }
      setLoading(false);
    }, 600);
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        background: "linear-gradient(135deg, #0B2E6F 0%, #1E4E8C 100%)",
      }}
    >
      <div className="w-full max-w-sm" data-ocid="login.card">
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: "rgba(245,158,11,0.2)" }}
          >
            <CircleDot size={32} color="#F59E0B" />
          </div>
          <h1 className="text-3xl font-bold text-white">
            Cric<span style={{ color: "#F59E0B" }}>Stats</span>{" "}
            <span style={{ color: "#F59E0B", fontWeight: 400 }}>Pro</span>
          </h1>
          <p className="text-white/60 mt-1 text-sm">Cricket Score Management</p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">
            Admin Login
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="username" className="text-gray-700 font-medium">
                Username
              </Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1"
                data-ocid="login.input"
                required
              />
            </div>
            <div>
              <Label htmlFor="password" className="text-gray-700 font-medium">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1"
                required
              />
            </div>
            {error && (
              <p className="text-red-500 text-sm" data-ocid="login.error_state">
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={loading}
              className="w-full text-white font-semibold"
              style={{ background: "linear-gradient(90deg,#0B2E6F,#1E4E8C)" }}
              data-ocid="login.submit_button"
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </div>

        <p className="text-center text-white/40 text-xs mt-6">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const NAV_ITEMS: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
  { id: "teams", label: "Teams", icon: <Shield size={18} /> },
  { id: "players", label: "Players", icon: <Users size={18} /> },
  { id: "matches", label: "Match Hub", icon: <Trophy size={18} /> },
  { id: "live", label: "Live Scoring", icon: <Radio size={18} /> },
  { id: "stats", label: "Player Stats", icon: <BarChart3 size={18} /> },
  { id: "hawkeye", label: "Hawk-Eye DRS", icon: <Eye size={18} /> },
  { id: "analytics360", label: "360° Analytics", icon: <Compass size={18} /> },
];

function Sidebar({
  activePage,
  onNavigate,
}: { activePage: Page; onNavigate: (p: Page) => void }) {
  return (
    <aside
      className="fixed left-0 top-0 h-full w-60 flex flex-col z-20 sidebar-gradient"
      style={{ boxShadow: "2px 0 16px rgba(0,0,0,0.18)" }}
    >
      {/* Brand */}
      <div
        className="px-6 py-6 border-b"
        style={{ borderColor: "rgba(255,255,255,0.12)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(245,158,11,0.25)" }}
          >
            <CircleDot size={20} color="#F59E0B" />
          </div>
          <div>
            <span className="text-white font-bold text-lg leading-none">
              Cric<span className="text-white">Stats</span>
            </span>
            <span className="block text-xs" style={{ color: "#F59E0B" }}>
              Pro
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => (
          <button
            type="button"
            key={item.id}
            onClick={() => onNavigate(item.id)}
            data-ocid={`nav.${item.id}.link`}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
              activePage === item.id
                ? "nav-item-active text-white"
                : "nav-item-hover text-white/70 hover:text-white"
            }`}
          >
            <span
              className={
                activePage === item.id ? "text-yellow-400" : "opacity-70"
              }
            >
              {item.icon}
            </span>
            {item.label}
            {item.id === "live" && (
              <span className="ml-auto text-xs px-1.5 py-0.5 rounded-full live-badge">
                LIVE
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div
        className="px-4 py-4 text-xs text-white/30 border-t"
        style={{ borderColor: "rgba(255,255,255,0.08)" }}
      >
        CricStats Pro v1.0
      </div>
    </aside>
  );
}

// ─── Top Bar ──────────────────────────────────────────────────────────────────
function TopBar({
  title,
  searchValue,
  onSearchChange,
  onLogout,
  actor,
  accessReady,
}: {
  title: string;
  searchValue: string;
  onSearchChange: (v: string) => void;
  onLogout: () => void;
  actor?: backendInterface | null;
  accessReady?: boolean;
}) {
  async function checkBackend() {
    if (actor) {
      try {
        const teams = await actor.getAllTeams();
        const count = Array.isArray(teams) ? teams.length : "?";
        toast.success(`Backend reachable — ${count} teams`);
        return;
      } catch (e: any) {
        const msg = e instanceof Error ? e.message : String(e);
        toast.error(`Actor error: ${msg}`);
        // continue to try HTTP ping
      }
    }

    // Fallback: try a simple HTTP GET to configured backend_host (if any)
    const host =
      env?.backend_host && env.backend_host !== "undefined"
        ? env.backend_host
        : "http://127.0.0.1:8081";
    try {
      const res = await fetch(host, { method: "GET" });
      if (res.ok) {
        toast.success(`Backend HTTP reachable at ${host}`);
      } else {
        toast.error(`Backend HTTP responded ${res.status} ${res.statusText}`);
      }
    } catch (err: any) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`HTTP check failed: ${msg}`);
    }
  }
  return (
    <header
      className="topbar-gradient h-14 flex items-center px-6 gap-4 sticky top-0 z-10"
      style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}
    >
      <h1 className="text-white font-bold text-lg min-w-fit">{title}</h1>
      <div className="flex-1 max-w-xs">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50"
            size={15}
          />
          <input
            className="w-full pl-8 pr-3 py-1.5 rounded-lg text-sm text-white placeholder-white/40 outline-none"
            style={{
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.15)",
            }}
            placeholder="Search..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            data-ocid="topbar.search_input"
          />
        </div>
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-3">
        <span className="text-white/80 text-sm font-medium">Admin</span>
        <Button
          size="sm"
          variant={accessReady ? "outline" : "ghost"}
          onClick={checkBackend}
          className="border-white/30 text-white/80 hover:text-white hover:bg-white/10"
          style={{ background: "transparent" }}
          data-ocid="topbar.check_backend_button"
        >
          {accessReady ? (
            <span style={{ color: "#10B981" }}>Backend</span>
          ) : (
            <span style={{ color: "#F59E0B" }}>Backend</span>
          )}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={onLogout}
          className="border-white/30 text-white/80 hover:text-white hover:bg-white/10"
          style={{ background: "transparent" }}
          data-ocid="topbar.logout_button"
        >
          <LogOut size={14} className="mr-1" /> Logout
        </Button>
      </div>
    </header>
  );
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({
  title,
  value,
  icon,
  iconBg,
  trend,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  iconBg: string;
  trend?: string;
}) {
  return (
    <div className="kpi-card p-5 flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-3xl font-bold mt-1" style={{ color: "#1E4E8C" }}>
          {value}
        </p>
        {trend && <p className="text-xs text-gray-400 mt-1">{trend}</p>}
      </div>
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center"
        style={{ background: iconBg }}
      >
        {icon}
      </div>
    </div>
  );
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────
function DashboardPage({
  teams,
  players,
  matches,
  allBalls,
}: {
  teams: Team[];
  players: Player[];
  matches: CricketMatch[];
  allBalls: Map<string, BallRecord[]>;
}) {
  const liveMatches = matches.filter((m) => m.status === MatchStatus.live);
  const recentMatches = [...matches]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  // Compute runs per team per match for bar chart
  const barData = useMemo(() => {
    return matches.slice(-10).map((match) => {
      const balls = allBalls.get(match.id.toString()) ?? [];
      const team1 = teams.find((t) => t.id === match.team1Id);
      const team2 = teams.find((t) => t.id === match.team2Id);
      const t1Players = new Set(team1?.playerIds.map(String) ?? []);
      const t2Players = new Set(team2?.playerIds.map(String) ?? []);
      let t1Runs = 0;
      let t2Runs = 0;
      for (const b of balls) {
        const r = getBallRuns(b.outcome);
        if (t1Players.has(b.batsmanId.toString())) t1Runs += r;
        else if (t2Players.has(b.batsmanId.toString())) t2Runs += r;
      }
      return {
        match: `M${match.id}`,
        [team1?.name ?? "Team 1"]: t1Runs,
        [team2?.name ?? "Team 2"]: t2Runs,
      };
    });
  }, [matches, allBalls, teams]);

  // Top 3 players by runs for line chart
  const topPlayerData = useMemo(() => {
    const playerRuns: Record<string, number[]> = {};
    for (const player of players.slice(0, 6)) {
      playerRuns[player.name] = [];
    }
    for (let i = 0; i < Math.min(matches.length, 10); i++) {
      const match = matches[i];
      const balls = allBalls.get(match.id.toString()) ?? [];
      for (const p of players.slice(0, 6)) {
        const runs = balls
          .filter((b) => b.batsmanId === p.id && isLegalDelivery(b.outcome))
          .reduce((acc, b) => acc + getBallRuns(b.outcome), 0);
        playerRuns[p.name].push(runs);
      }
    }
    const maxLen = Math.max(
      ...Object.values(playerRuns).map((a) => a.length),
      0,
    );
    return Array.from({ length: maxLen }, (_, i) => {
      const point: Record<string, string | number> = { match: `M${i + 1}` };
      for (const [name, arr] of Object.entries(playerRuns)) {
        point[name] = arr[i] ?? 0;
      }
      return point;
    });
  }, [matches, allBalls, players]);

  // Top 5 batsmen
  const topBatsmen = useMemo(() => {
    return players
      .map((p) => {
        let runs = 0;
        let balls = 0;
        for (const [, matchBalls] of allBalls) {
          for (const b of matchBalls) {
            if (b.batsmanId === p.id) {
              if (isLegalDelivery(b.outcome)) {
                runs += getBallRuns(b.outcome);
                balls++;
              }
            }
          }
        }
        const team = teams.find((t) => t.id === p.teamId);
        return {
          name: p.name,
          team: team?.name ?? "-",
          runs,
          balls,
          sr: balls > 0 ? ((runs / balls) * 100).toFixed(1) : "0.0",
        };
      })
      .sort((a, b) => b.runs - a.runs)
      .slice(0, 5);
  }, [players, allBalls, teams]);

  const COLORS = [
    "#1E4E8C",
    "#F59E0B",
    "#10B981",
    "#EF4444",
    "#8B5CF6",
    "#06B6D4",
  ];

  const team1Name = teams[0]?.name ?? "Team 1";
  const team2Name = teams[1]?.name ?? "Team 2";

  return (
    <div className="space-y-6" data-ocid="dashboard.page">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Total Matches"
          value={matches.length}
          icon={<Trophy size={22} color="#1E4E8C" />}
          iconBg="rgba(30,78,140,0.1)"
          trend={`${liveMatches.length} live now`}
        />
        <KpiCard
          title="Total Teams"
          value={teams.length}
          icon={<Shield size={22} color="#F59E0B" />}
          iconBg="rgba(245,158,11,0.1)"
        />
        <KpiCard
          title="Total Players"
          value={players.length}
          icon={<Users size={22} color="#10B981" />}
          iconBg="rgba(16,185,129,0.1)"
        />
        <KpiCard
          title="Live Matches"
          value={liveMatches.length}
          icon={<Activity size={22} color="#EF4444" />}
          iconBg="rgba(239,68,68,0.1)"
          trend="In progress"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Bar chart */}
        <div
          className="bg-white rounded-xl p-5"
          style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
        >
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 size={16} color="#1E4E8C" /> Team Runs Comparison
          </h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={barData}
                margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="match" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey={team1Name} fill="#1E4E8C" radius={[3, 3, 0, 0]} />
                <Bar dataKey={team2Name} fill="#F59E0B" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div
              className="h-[220px] flex items-center justify-center text-gray-400 text-sm"
              data-ocid="dashboard.chart.empty_state"
            >
              No match data yet
            </div>
          )}
        </div>

        {/* Line chart */}
        <div
          className="bg-white rounded-xl p-5"
          style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
        >
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp size={16} color="#F59E0B" /> Player Runs Progression
          </h3>
          {topPlayerData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart
                data={topPlayerData}
                margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="match" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                {players.slice(0, 3).map((p, i) => (
                  <Line
                    key={p.id.toString()}
                    type="monotone"
                    dataKey={p.name}
                    stroke={COLORS[i]}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div
              className="h-[220px] flex items-center justify-center text-gray-400 text-sm"
              data-ocid="dashboard.linechart.empty_state"
            >
              No player data yet
            </div>
          )}
        </div>
      </div>

      {/* Recent Matches + Top Players */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent matches */}
        <div
          className="bg-white rounded-xl p-5"
          style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
        >
          <h3 className="font-semibold text-gray-800 mb-4">Recent Matches</h3>
          {recentMatches.length === 0 ? (
            <p
              className="text-gray-400 text-sm text-center py-8"
              data-ocid="dashboard.matches.empty_state"
            >
              No matches yet
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Match</TableHead>
                  <TableHead>Format</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentMatches.map((m, i) => {
                  const t1 = teams.find((t) => t.id === m.team1Id);
                  const t2 = teams.find((t) => t.id === m.team2Id);
                  return (
                    <TableRow
                      key={m.id.toString()}
                      data-ocid={`dashboard.matches.item.${i + 1}`}
                    >
                      <TableCell className="text-xs font-medium">
                        {t1?.name ?? "?"} vs {t2?.name ?? "?"}
                      </TableCell>
                      <TableCell>
                        <FormatBadge format={m.format} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={m.status} />
                      </TableCell>
                      <TableCell className="text-xs text-gray-500">
                        {m.date}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Top players */}
        <div
          className="bg-white rounded-xl p-5"
          style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
        >
          <h3 className="font-semibold text-gray-800 mb-4">Top Batsmen</h3>
          {topBatsmen.length === 0 ? (
            <p
              className="text-gray-400 text-sm text-center py-8"
              data-ocid="dashboard.batsmen.empty_state"
            >
              No batting data yet
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Player</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead>Runs</TableHead>
                  <TableHead>SR</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topBatsmen.map((p, i) => (
                  <TableRow
                    key={p.name}
                    data-ocid={`dashboard.batsmen.item.${i + 1}`}
                  >
                    <TableCell
                      className="font-bold"
                      style={{ color: i === 0 ? "#F59E0B" : "#888" }}
                    >
                      {i + 1}
                    </TableCell>
                    <TableCell className="font-medium text-sm">
                      {p.name}
                    </TableCell>
                    <TableCell className="text-xs text-gray-500">
                      {p.team}
                    </TableCell>
                    <TableCell
                      className="font-bold"
                      style={{ color: "#1E4E8C" }}
                    >
                      {p.runs}
                    </TableCell>
                    <TableCell className="text-xs">{p.sr}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Format / Status Badges ───────────────────────────────────────────────────
function FormatBadge({ format }: { format: MatchFormat }) {
  const map: Record<string, { label: string; bg: string; color: string }> = {
    [MatchFormat.t20]: {
      label: "T20",
      bg: "rgba(30,78,140,0.1)",
      color: "#1E4E8C",
    },
    [MatchFormat.odi]: {
      label: "ODI",
      bg: "rgba(16,185,129,0.1)",
      color: "#059669",
    },
    [MatchFormat.test]: {
      label: "Test",
      bg: "rgba(139,92,246,0.1)",
      color: "#7C3AED",
    },
    [MatchFormat.over18]: {
      label: "18 Over",
      bg: "rgba(245,158,11,0.15)",
      color: "#B45309",
    },
  };
  const s = map[format] ?? {
    label:
      format === ("over18" as any) ? "18 Over" : String(format).toUpperCase(),
    bg: "rgba(245,158,11,0.15)",
    color: "#B45309",
  };
  return (
    <span
      className="text-xs font-bold px-2 py-0.5 rounded-full"
      style={{ background: s.bg, color: s.color }}
    >
      {s.label}
    </span>
  );
}

function StatusBadge({ status }: { status: MatchStatus }) {
  if (status === MatchStatus.live)
    return (
      <span className="text-xs font-bold px-2 py-0.5 rounded-full live-badge">
        LIVE
      </span>
    );
  if (status === MatchStatus.upcoming)
    return (
      <span
        className="text-xs font-bold px-2 py-0.5 rounded-full"
        style={{ background: "rgba(245,158,11,0.1)", color: "#B45309" }}
      >
        Upcoming
      </span>
    );
  return (
    <span
      className="text-xs font-bold px-2 py-0.5 rounded-full"
      style={{ background: "rgba(107,114,128,0.1)", color: "#4B5563" }}
    >
      Done
    </span>
  );
}

// ─── Teams Page ───────────────────────────────────────────────────────────────
function TeamsPage({
  teams,
  players,
  onRefresh,
  actor,
  accessReady,
  onSeedDemo,
  onCreateTeamLocal,
}: {
  teams: Team[];
  players: Player[];
  onRefresh: () => void;
  actor: backendInterface;
  accessReady: boolean;
  onSeedDemo?: () => void;
  onCreateTeamLocal?: (name: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!teamName.trim()) return;
    setFormError("");
    setSaving(true);
    try {
      if (actor && accessReady) {
        await actor.createTeam(teamName.trim());
        toast.success("Team created!");
        setTeamName("");
        setFormError("");
        setOpen(false);
        onRefresh();
        return;
      }
    } catch (_err) {
      console.warn(
        "Backend createTeam failed, trying local creation fallback",
        _err,
      );
    }

    if (onCreateTeamLocal) {
      onCreateTeamLocal(teamName.trim());
      toast.success("Team created!");
      setTeamName("");
      setFormError("");
      setOpen(false);
    } else {
      setFormError("Failed to create team. Please try again.");
    }
    setSaving(false);
  }

  return (
    <div className="space-y-6" data-ocid="teams.page">
      <div className="flex items-center justify-between">
        <p className="text-gray-500 text-sm">{teams.length} teams registered</p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              style={{ background: "#1E4E8C", color: "white" }}
              data-ocid="teams.open_modal_button"
            >
              <Plus size={16} className="mr-2" /> Add Team
            </Button>
          </DialogTrigger>
          <DialogContent data-ocid="teams.dialog">
            <DialogHeader>
              <DialogTitle>Create New Team</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-2">
              <div>
                <Label>Team Name</Label>
                <Input
                  placeholder="e.g. Mumbai Indians"
                  value={teamName}
                  onChange={(e) => {
                    setTeamName(e.target.value);
                    setFormError("");
                  }}
                  className="mt-1"
                  data-ocid="teams.input"
                  required
                />
              </div>
              {formError && (
                <p
                  className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                  data-ocid="teams.error_state"
                >
                  {formError}
                </p>
              )}
              {!accessReady && (
                <p
                  className="text-xs text-amber-600 flex items-center gap-1"
                  data-ocid="teams.loading_state"
                >
                  <Loader2 className="h-3 w-3 animate-spin" /> Connecting to
                  backend...
                </p>
              )}
              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setOpen(false);
                    setFormError("");
                  }}
                  data-ocid="teams.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  style={{ background: "#1E4E8C", color: "white" }}
                  data-ocid="teams.submit_button"
                >
                  {saving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {saving ? "Creating..." : "Create Team"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {teams.length === 0 ? (
        <div
          className="text-center py-20 bg-white rounded-xl"
          style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
          data-ocid="teams.empty_state"
        >
          <Shield size={48} className="mx-auto mb-3 opacity-20" />
          <p className="text-gray-400">No teams yet. Create your first team!</p>
          {onSeedDemo && (
            <div className="mt-4">
              <Button onClick={onSeedDemo} data-ocid="teams.seed_button">
                Seed demo teams (CSK, MI)
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {teams.map((team, i) => {
            const teamPlayers = players.filter((p) => p.teamId === team.id);
            const batsmen = teamPlayers.filter(
              (p) => p.role === PlayerRole.batsman,
            ).length;
            const bowlers = teamPlayers.filter(
              (p) => p.role === PlayerRole.bowler,
            ).length;
            const allrounders = teamPlayers.filter(
              (p) => p.role === PlayerRole.allrounder,
            ).length;
            const wicketKeepers = teamPlayers.filter(
              (p) => p.role === PlayerRole.wicketKeeper,
            ).length;
            const captains = teamPlayers.filter(
              (p) => p.role === PlayerRole.captain,
            ).length;
            return (
              <div
                key={team.id.toString()}
                className="bg-white rounded-xl p-5"
                style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
                data-ocid={`teams.item.${i + 1}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{ background: "rgba(30,78,140,0.1)" }}
                  >
                    <Shield size={20} color="#1E4E8C" />
                  </div>
                  <span className="text-xs text-gray-400">
                    ID #{team.id.toString()}
                  </span>
                </div>
                <h3 className="font-bold text-gray-800 text-lg">{team.name}</h3>
                <p className="text-gray-500 text-sm mt-1">
                  {teamPlayers.length} players
                </p>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {batsmen > 0 && (
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: "rgba(30,78,140,0.1)",
                        color: "#1E4E8C",
                      }}
                    >
                      {batsmen} Bat
                    </span>
                  )}
                  {bowlers > 0 && (
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: "rgba(239,68,68,0.1)",
                        color: "#DC2626",
                      }}
                    >
                      {bowlers} Bowl
                    </span>
                  )}
                  {allrounders > 0 && (
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: "rgba(16,185,129,0.1)",
                        color: "#059669",
                      }}
                    >
                      {allrounders} AR
                    </span>
                  )}
                  {wicketKeepers > 0 && (
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: "rgba(6,182,212,0.12)",
                        color: "#0891B2",
                      }}
                    >
                      {wicketKeepers} WK
                    </span>
                  )}
                  {captains > 0 && (
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: "rgba(245,158,11,0.15)",
                        color: "#B45309",
                      }}
                    >
                      {captains} ★ C
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Players Page ─────────────────────────────────────────────────────────────
function PlayersPage({
  players,
  teams,
  onRefresh,
  searchQuery,
  actor,
  accessReady,
  onCreatePlayerLocal,
  onUpdatePlayerLocal,
  onDeletePlayerLocal,
}: {
  players: Player[];
  teams: Team[];
  onRefresh: () => void;
  searchQuery: string;
  actor: backendInterface;
  accessReady: boolean;
  onCreatePlayerLocal?: (
    name: string,
    role: PlayerRole,
    teamId: bigint,
    bowling_style?: string | null,
  ) => void;
  onUpdatePlayerLocal?: (
    id: bigint,
    name: string,
    role: PlayerRole,
    bowling_style?: string | null,
    player_status?: string | null,
  ) => void;
  onDeletePlayerLocal?: (id: bigint) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState<PlayerRole | "">("");
  const [teamId, setTeamId] = useState("");
  const [bowlingStyle, setBowlingStyle] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Edit modal state
  const [editOpen, setEditOpen] = useState(false);
  const [editPlayer, setEditPlayer] = useState<Player | null>(null);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState<PlayerRole | "">("");
  const [editBowlingStyle, setEditBowlingStyle] = useState("");
  const [editStatus, setEditStatus] = useState<"active" | "inactive">("active");
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");

  // Delete modal state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [playerToDelete, setPlayerToDelete] = useState<Player | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  function openDeleteModal(p: Player) {
    setPlayerToDelete(p);
    setDeleteError("");
    setDeleteOpen(true);
  }

  async function handleDeleteConfirm() {
    if (!playerToDelete) return;
    setDeleting(true);
    setDeleteError("");
    const targetPlayer = playerToDelete;

    try {
      if (actor && accessReady) {
        await actor.deletePlayer(targetPlayer.id);
        toast.success(`Player "${targetPlayer.name}" deleted!`);
        setDeleteOpen(false);
        setPlayerToDelete(null);
        setDeleting(false);
        onRefresh();
        return;
      }
    } catch (_err) {
      console.warn("Backend deletePlayer failed, using local fallback", _err);
    }

    if (onDeletePlayerLocal) {
      onDeletePlayerLocal(targetPlayer.id);
      toast.success(`Player "${targetPlayer.name}" deleted!`);
      setDeleteOpen(false);
      setPlayerToDelete(null);
    } else {
      setDeleteError("Failed to delete player.");
    }
    setDeleting(false);
  }

  const filtered = players.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!name.trim() || !role || !teamId) {
      setFormError("Please fill all fields: name, role, and team.");
      return;
    }
    setSaving(true);
    try {
      if (actor && accessReady) {
        await actor.createPlayer(
          name.trim(),
          role as PlayerRole,
          BigInt(teamId),
          (bowlingStyle as BowlingStyle) || null,
        );
        toast.success("Player created!");
        setName("");
        setRole("");
        setTeamId("");
        setBowlingStyle("");
        setFormError("");
        setOpen(false);
        onRefresh();
        return;
      }
    } catch (_err) {
      console.warn("Backend createPlayer failed, using local fallback", _err);
    }

    if (onCreatePlayerLocal) {
      onCreatePlayerLocal(
        name.trim(),
        role as PlayerRole,
        BigInt(teamId),
        (bowlingStyle as BowlingStyle) || null,
      );
      toast.success("Player created!");
      setName("");
      setRole("");
      setTeamId("");
      setBowlingStyle("");
      setFormError("");
      setOpen(false);
    } else {
      setFormError("Failed to create player.");
    }
    setSaving(false);
  }

  function openEditModal(p: Player) {
    setEditPlayer(p);
    setEditName(p.name);
    setEditRole(p.role);
    const pStyle = (p as Player & { bowling_style?: string }).bowling_style;
    setEditBowlingStyle(pStyle ?? "");
    const pStatus = (p as Player & { player_status?: string }).player_status;
    setEditStatus(
      (pStatus === "inactive" ? "inactive" : "active") as "active" | "inactive",
    );
    setEditError("");
    setEditOpen(true);
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    setEditError("");
    if (!editPlayer || !editName.trim() || !editRole) {
      setEditError("Please fill all required fields.");
      return;
    }
    setEditSaving(true);
    try {
      if (actor && accessReady) {
        const extActor = actor as unknown as {
          updatePlayer(
            id: bigint,
            name: string,
            role: PlayerRole,
            bowling_style: BowlingStyle | null,
            player_status: string | null,
          ): Promise<void>;
        };
        await extActor.updatePlayer(
          editPlayer.id,
          editName.trim(),
          editRole as PlayerRole,
          (editBowlingStyle as BowlingStyle) || null,
          editStatus,
        );
        toast.success("Player updated!");
        setEditOpen(false);
        setEditPlayer(null);
        onRefresh();
        return;
      }
    } catch (_err) {
      console.warn("Backend updatePlayer failed, using local fallback", _err);
    }

    if (onUpdatePlayerLocal) {
      onUpdatePlayerLocal(
        editPlayer.id,
        editName.trim(),
        editRole as PlayerRole,
        (editBowlingStyle as BowlingStyle) || null,
        editStatus,
      );
      toast.success("Player updated!");
      setEditOpen(false);
      setEditPlayer(null);
    } else {
      setEditError("Failed to update player.");
    }
    setEditSaving(false);
  }

  function roleBadge(r: PlayerRole) {
    if (r === PlayerRole.batsman)
      return (
        <span
          className="text-xs px-2 py-0.5 rounded-full font-medium"
          style={{ background: "rgba(30,78,140,0.1)", color: "#1E4E8C" }}
        >
          Batsman
        </span>
      );
    if (r === PlayerRole.bowler)
      return (
        <span
          className="text-xs px-2 py-0.5 rounded-full font-medium"
          style={{ background: "rgba(239,68,68,0.1)", color: "#DC2626" }}
        >
          Bowler
        </span>
      );
    if (r === PlayerRole.wicketKeeper)
      return (
        <span
          className="text-xs px-2 py-0.5 rounded-full font-medium"
          style={{ background: "rgba(6,182,212,0.12)", color: "#0891B2" }}
        >
          Wicket Keeper
        </span>
      );
    if (r === PlayerRole.captain)
      return (
        <span
          className="text-xs px-2 py-0.5 rounded-full font-medium"
          style={{ background: "rgba(245,158,11,0.15)", color: "#B45309" }}
        >
          ★ Captain
        </span>
      );
    return (
      <span
        className="text-xs px-2 py-0.5 rounded-full font-medium"
        style={{ background: "rgba(16,185,129,0.1)", color: "#059669" }}
      >
        All-rounder
      </span>
    );
  }

  function statusBadge(status: string | undefined) {
    const isActive = status !== "inactive";
    return (
      <span
        className="text-xs px-2 py-0.5 rounded-full font-medium"
        style={
          isActive
            ? { background: "rgba(16,185,129,0.12)", color: "#059669" }
            : { background: "rgba(107,114,128,0.12)", color: "#6B7280" }
        }
      >
        {isActive ? "Active" : "Inactive"}
      </span>
    );
  }

  return (
    <div className="space-y-4" data-ocid="players.page">
      <div className="flex items-center justify-between">
        <p className="text-gray-500 text-sm">
          {filtered.length} players{" "}
          {searchQuery ? `matching "${searchQuery}"` : "total"}
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              style={{ background: "#1E4E8C", color: "white" }}
              data-ocid="players.open_modal_button"
            >
              <Plus size={16} className="mr-2" /> Add Player
            </Button>
          </DialogTrigger>
          <DialogContent data-ocid="players.dialog">
            <DialogHeader>
              <DialogTitle>Add New Player</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-2">
              <div>
                <Label>Player Name</Label>
                <Input
                  placeholder="e.g. Virat Kohli"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFormError("");
                  }}
                  className="mt-1"
                  data-ocid="players.input"
                  required
                />
              </div>
              <div>
                <Label>Role</Label>
                <Select
                  value={role}
                  onValueChange={(v) => {
                    setRole(v as PlayerRole);
                    if (
                      v === PlayerRole.batsman ||
                      v === PlayerRole.wicketKeeper ||
                      v === PlayerRole.captain
                    )
                      setBowlingStyle("");
                    setFormError("");
                  }}
                >
                  <SelectTrigger className="mt-1" data-ocid="players.select">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={PlayerRole.batsman}>Batsman</SelectItem>
                    <SelectItem value={PlayerRole.bowler}>Bowler</SelectItem>
                    <SelectItem value={PlayerRole.allrounder}>
                      All-rounder
                    </SelectItem>
                    <SelectItem value={PlayerRole.wicketKeeper}>
                      Wicket Keeper
                    </SelectItem>
                    <SelectItem value={PlayerRole.captain}>Captain</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {(role === PlayerRole.bowler ||
                role === PlayerRole.allrounder) && (
                <div>
                  <Label>Bowling Style</Label>
                  <Select value={bowlingStyle} onValueChange={setBowlingStyle}>
                    <SelectTrigger
                      className="mt-1"
                      data-ocid="players.bowling_style.select"
                    >
                      <SelectValue placeholder="Select bowling style" />
                    </SelectTrigger>
                    <SelectContent>
                      {BOWLING_STYLE_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div>
                <Label>Team</Label>
                <Select
                  value={teamId}
                  onValueChange={(v) => {
                    setTeamId(v);
                    setFormError("");
                  }}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map((t) => (
                      <SelectItem key={t.id.toString()} value={t.id.toString()}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {formError && (
                <p
                  className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                  data-ocid="players.error_state"
                >
                  {formError}
                </p>
              )}
              {!accessReady && (
                <p
                  className="text-xs text-amber-600 flex items-center gap-1"
                  data-ocid="players.loading_state"
                >
                  <Loader2 className="h-3 w-3 animate-spin" /> Connecting to
                  backend...
                </p>
              )}
              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setOpen(false);
                    setFormError("");
                  }}
                  data-ocid="players.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  style={{ background: "#1E4E8C", color: "white" }}
                  data-ocid="players.submit_button"
                >
                  {saving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {saving ? "Adding..." : "Add Player"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Player Dialog */}
      <Dialog
        open={editOpen}
        onOpenChange={(v) => {
          setEditOpen(v);
          if (!v) setEditPlayer(null);
        }}
      >
        <DialogContent data-ocid="players.edit.dialog">
          <DialogHeader>
            <DialogTitle>Edit Player</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4 pt-2">
            <div>
              <Label>Player Name</Label>
              <Input
                placeholder="e.g. Virat Kohli"
                value={editName}
                onChange={(e) => {
                  setEditName(e.target.value);
                  setEditError("");
                }}
                className="mt-1"
                data-ocid="players.edit.input"
                required
              />
            </div>
            <div>
              <Label>Role</Label>
              <Select
                value={editRole}
                onValueChange={(v) => {
                  setEditRole(v as PlayerRole);
                  if (
                    v === PlayerRole.batsman ||
                    v === PlayerRole.wicketKeeper ||
                    v === PlayerRole.captain
                  )
                    setEditBowlingStyle("");
                  setEditError("");
                }}
              >
                <SelectTrigger
                  className="mt-1"
                  data-ocid="players.edit.role.select"
                >
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={PlayerRole.batsman}>Batsman</SelectItem>
                  <SelectItem value={PlayerRole.bowler}>Bowler</SelectItem>
                  <SelectItem value={PlayerRole.allrounder}>
                    All-rounder
                  </SelectItem>
                  <SelectItem value={PlayerRole.wicketKeeper}>
                    Wicket Keeper
                  </SelectItem>
                  <SelectItem value={PlayerRole.captain}>Captain</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {(editRole === PlayerRole.bowler ||
              editRole === PlayerRole.allrounder) && (
              <div>
                <Label>Bowling Style</Label>
                <Select
                  value={editBowlingStyle}
                  onValueChange={setEditBowlingStyle}
                >
                  <SelectTrigger
                    className="mt-1"
                    data-ocid="players.edit.bowling_style.select"
                  >
                    <SelectValue placeholder="Select bowling style" />
                  </SelectTrigger>
                  <SelectContent>
                    {BOWLING_STYLE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label>Status</Label>
              <Select
                value={editStatus}
                onValueChange={(v) => setEditStatus(v as "active" | "inactive")}
              >
                <SelectTrigger
                  className="mt-1"
                  data-ocid="players.edit.status.select"
                >
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {editError && (
              <p
                className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                data-ocid="players.edit.error_state"
              >
                {editError}
              </p>
            )}
            {!accessReady && (
              <p className="text-xs text-amber-600 flex items-center gap-1">
                <Loader2 className="h-3 w-3 animate-spin" /> Connecting to
                backend...
              </p>
            )}
            <div className="flex gap-2 justify-between">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => {
                  const p = editPlayer;
                  setEditOpen(false);
                  if (p) openDeleteModal(p);
                }}
                data-ocid="players.edit.delete_button"
              >
                <Trash2 size={14} className="mr-1" /> Delete Player
              </Button>
              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditOpen(false);
                    setEditPlayer(null);
                  }}
                  data-ocid="players.edit.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={editSaving}
                  style={{ background: "#1E4E8C", color: "white" }}
                  data-ocid="players.edit.submit_button"
                >
                  {editSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {editSaving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Player Confirmation Dialog */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent data-ocid="players.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Player</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete player{" "}
              <strong className="text-gray-900">{playerToDelete?.name}</strong>?
              This action cannot be undone and will remove them from their team roster.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && (
            <p
              className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              data-ocid="players.delete.error_state"
            >
              {deleteError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setDeleteOpen(false);
                setPlayerToDelete(null);
                setDeleteError("");
              }}
              data-ocid="players.delete.cancel_button"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDeleteConfirm();
              }}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white"
              data-ocid="players.delete.confirm_button"
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Deleting...
                </>
              ) : (
                "Delete Player"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div
        className="bg-white rounded-xl overflow-hidden"
        style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
      >
        {filtered.length === 0 ? (
          <div
            className="text-center py-16 text-gray-400"
            data-ocid="players.empty_state"
          >
            <Users size={40} className="mx-auto mb-2 opacity-20" />
            <p>No players found</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow style={{ background: "#F8FAFC" }}>
                <TableHead>#</TableHead>
                <TableHead>Player Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Bowling Style</TableHead>
                <TableHead>Team</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p, i) => {
                const team = teams.find((t) => t.id === p.teamId);
                const pStyle = (p as Player & { bowling_style?: string })
                  .bowling_style;
                const pStatus = (p as Player & { player_status?: string })
                  .player_status;
                return (
                  <TableRow
                    key={p.id.toString()}
                    data-ocid={`players.item.${i + 1}`}
                  >
                    <TableCell className="text-gray-400 text-sm">
                      {i + 1}
                    </TableCell>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>{roleBadge(p.role)}</TableCell>
                    <TableCell>
                      {(p.role === PlayerRole.bowler ||
                        p.role === PlayerRole.allrounder) &&
                      pStyle ? (
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{
                            background: "rgba(139,92,246,0.1)",
                            color: "#6D28D9",
                          }}
                        >
                          {bowlingStyleLabel(pStyle)}
                        </span>
                      ) : (
                        <span className="text-gray-300 text-xs">
                          {"\u2014"}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-gray-500 text-sm">
                      {team?.name ?? "-"}
                    </TableCell>
                    <TableCell>{statusBadge(pStatus)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditModal(p)}
                          data-ocid={`players.edit_button.${i + 1}`}
                          className="h-7 px-2 text-gray-500 hover:text-blue-700"
                        >
                          <Pencil size={13} className="mr-1" /> Edit
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => openDeleteModal(p)}
                          data-ocid={`players.delete_button.${i + 1}`}
                          className="h-7 px-2 text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 size={13} className="mr-1" /> Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

// ─── Match Hub Page ───────────────────────────────────────────────────────────
function MatchHubPage({
  matches,
  teams,
  allBalls,
  onRefresh,
  actor,
  accessReady,
  onCreateMatchLocal,
}: {
  matches: CricketMatch[];
  teams: Team[];
  allBalls: Map<string, BallRecord[]>;
  onRefresh: () => void;
  actor: backendInterface;
  accessReady: boolean;
  onCreateMatchLocal?: (
    team1Id: bigint,
    team2Id: bigint,
    format: MatchFormat,
    date: string,
  ) => void;
}) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<MatchFormat | "">("");
  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");
  const [date, setDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [viewMatch, setViewMatch] = useState<CricketMatch | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!format || !team1 || !team2 || !date) {
      toast.error("Please fill all fields");
      return;
    }
    if (team1 === team2) {
      toast.error("Teams must be different");
      return;
    }
    setSaving(true);
    try {
      if (actor && accessReady) {
        await actor.createMatch(
          BigInt(team1),
          BigInt(team2),
          format as MatchFormat,
          date,
        );
        toast.success("Match created!");
        setFormat("");
        setTeam1("");
        setTeam2("");
        setDate("");
        setOpen(false);
        onRefresh();
        return;
      }
    } catch (_err) {
      console.warn("Backend createMatch failed, using local fallback", _err);
    }

    if (onCreateMatchLocal) {
      onCreateMatchLocal(
        BigInt(team1),
        BigInt(team2),
        format as MatchFormat,
        date,
      );
      toast.success("Match created!");
      setFormat("");
      setTeam1("");
      setTeam2("");
      setDate("");
      setOpen(false);
    } else {
      toast.error("Failed to create match.");
    }
    setSaving(false);
  }

  return (
    <div className="space-y-6" data-ocid="matches.page">
      <div className="flex items-center justify-between">
        <p className="text-gray-500 text-sm">{matches.length} matches total</p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              style={{ background: "#1E4E8C", color: "white" }}
              data-ocid="matches.open_modal_button"
            >
              <Plus size={16} className="mr-2" /> Create Match
            </Button>
          </DialogTrigger>
          <DialogContent data-ocid="matches.dialog">
            <DialogHeader>
              <DialogTitle>Create New Match</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-2">
              <div>
                <Label>Format</Label>
                <Select
                  value={format}
                  onValueChange={(v) => setFormat(v as MatchFormat)}
                >
                  <SelectTrigger className="mt-1" data-ocid="matches.select">
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={MatchFormat.t20}>
                      T20 (20 overs)
                    </SelectItem>
                    <SelectItem value={MatchFormat.over18}>
                      18 Over (18 overs)
                    </SelectItem>
                    <SelectItem value={MatchFormat.odi}>
                      ODI (50 overs)
                    </SelectItem>
                    <SelectItem value={MatchFormat.test}>
                      Test (Unlimited)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Team 1</Label>
                <Select value={team1} onValueChange={setTeam1}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select Team 1" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map((t) => (
                      <SelectItem key={t.id.toString()} value={t.id.toString()}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Team 2</Label>
                <Select value={team2} onValueChange={setTeam2}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select Team 2" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map((t) => (
                      <SelectItem key={t.id.toString()} value={t.id.toString()}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Date</Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1"
                  data-ocid="matches.input"
                  required
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  data-ocid="matches.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  style={{ background: "#1E4E8C", color: "white" }}
                  data-ocid="matches.submit_button"
                >
                  {saving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {saving ? "Creating..." : "Create Match"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Match cards */}
      {matches.length === 0 ? (
        <div
          className="text-center py-20 bg-white rounded-xl"
          style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
          data-ocid="matches.empty_state"
        >
          <Trophy size={48} className="mx-auto mb-3 opacity-20" />
          <p className="text-gray-400">
            No matches yet. Create your first match!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {matches.map((m, i) => {
            const t1 = teams.find((t) => t.id === m.team1Id);
            const t2 = teams.find((t) => t.id === m.team2Id);
            const balls = allBalls.get(m.id.toString()) ?? [];
            const totalRuns = balls.reduce(
              (acc, b) => acc + getBallRuns(b.outcome),
              0,
            );
            const wickets = balls.filter(
              (b) => b.outcome.__kind__ === "wicket",
            ).length;
            return (
              <div
                key={m.id.toString()}
                className="bg-white rounded-xl p-5"
                style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
                data-ocid={`matches.item.${i + 1}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <FormatBadge format={m.format} />
                  <StatusBadge status={m.status} />
                </div>
                <h3 className="font-bold text-gray-800">{t1?.name ?? "?"}</h3>
                <p className="text-gray-400 text-xs my-1">vs</p>
                <h3 className="font-bold text-gray-800">{t2?.name ?? "?"}</h3>
                <div className="mt-3 pt-3 border-t flex items-center justify-between">
                  <div className="text-sm">
                    <span className="font-bold" style={{ color: "#1E4E8C" }}>
                      {totalRuns}
                    </span>
                    <span className="text-gray-400 text-xs ml-1">runs</span>
                    <span className="mx-2 text-gray-300">·</span>
                    <span className="font-bold" style={{ color: "#EF4444" }}>
                      {wickets}
                    </span>
                    <span className="text-gray-400 text-xs ml-1">wkts</span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setViewMatch(m)}
                    data-ocid={`matches.item.${i + 1}.button`}
                  >
                    <Eye size={12} className="mr-1" /> Scorecard
                  </Button>
                </div>
                <p className="text-gray-400 text-xs mt-2">{m.date}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Scorecard dialog */}
      <Dialog open={!!viewMatch} onOpenChange={() => setViewMatch(null)}>
        <DialogContent
          className="max-w-2xl"
          data-ocid="matches.scorecard.dialog"
        >
          <DialogHeader>
            <DialogTitle>
              Scorecard —{" "}
              {teams.find((t) => t.id === viewMatch?.team1Id)?.name ?? "?"} vs{" "}
              {teams.find((t) => t.id === viewMatch?.team2Id)?.name ?? "?"}
            </DialogTitle>
          </DialogHeader>
          {viewMatch && (
            <ScorecardView
              match={viewMatch}
              teams={teams}
              balls={allBalls.get(viewMatch.id.toString()) ?? []}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Scorecard View ───────────────────────────────────────────────────────────
function ScorecardView({
  match,
  teams,
  balls,
}: { match: CricketMatch; teams: Team[]; balls: BallRecord[] }) {
  const t1 = teams.find((t) => t.id === match.team1Id);
  const t2 = teams.find((t) => t.id === match.team2Id);

  function computeScore(teamPlayerIds: Set<string>, inningsNo: bigint) {
    const inningsBalls = balls.filter((b) => b.innings === inningsNo);
    let runs = 0;
    let wickets = 0;
    let legalBalls = 0;
    for (const b of inningsBalls) {
      runs += getBallRuns(b.outcome);
      if (isWicketOutcome(b.outcome)) wickets++;
      if (
        isLegalDelivery(b.outcome) &&
        teamPlayerIds.has(b.batsmanId.toString())
      )
        legalBalls++;
    }
    return { runs, wickets, overs: formatOverDisplay(legalBalls) };
  }

  const t1Ids = new Set(t1?.playerIds.map(String) ?? []);
  const t2Ids = new Set(t2?.playerIds.map(String) ?? []);
  const inn1 = computeScore(t1Ids, 1n);
  const inn2 = computeScore(t2Ids, 2n);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div
          className="rounded-lg p-4"
          style={{
            background: "rgba(30,78,140,0.05)",
            border: "1px solid rgba(30,78,140,0.1)",
          }}
        >
          <p className="font-bold text-sm" style={{ color: "#1E4E8C" }}>
            {t1?.name ?? "Team 1"} (Inn 1)
          </p>
          <p className="text-2xl font-bold mt-1">
            {inn1.runs}/{inn1.wickets}
          </p>
          <p className="text-xs text-gray-500">{inn1.overs} overs</p>
        </div>
        <div
          className="rounded-lg p-4"
          style={{
            background: "rgba(245,158,11,0.05)",
            border: "1px solid rgba(245,158,11,0.15)",
          }}
        >
          <p className="font-bold text-sm" style={{ color: "#B45309" }}>
            {t2?.name ?? "Team 2"} (Inn 2)
          </p>
          <p className="text-2xl font-bold mt-1">
            {inn2.runs}/{inn2.wickets}
          </p>
          <p className="text-xs text-gray-500">{inn2.overs} overs</p>
        </div>
      </div>
      <p className="text-xs text-gray-400 text-center">
        Total balls: {balls.length}
      </p>
    </div>
  );
}

// ─── Live Scoring Page ────────────────────────────────────────────────────────
function LiveScoringPage({
  matches,
  teams,
  players,
  allBalls,
  onBallAdded,
  actor,
  accessReady,
}: {
  matches: CricketMatch[];
  teams: Team[];
  players: Player[];
  allBalls: Map<string, BallRecord[]>;
  onBallAdded: (matchId: string, ball: BallRecord) => void;
  actor?: backendInterface;
  accessReady?: boolean;
}) {
  const [matchId, setMatchId] = useState("");
  const [innings, setInnings] = useState("1");
  const [batsmanId, setBatsmanId] = useState("");
  const [bowlerId, setBowlerId] = useState("");
  const [saving, setSaving] = useState(false);

  const activeMatches = matches.filter(
    (m) => m.status === MatchStatus.live || m.status === MatchStatus.upcoming,
  );
  const selectedMatch =
    matches.find((m) => m.id.toString() === matchId) ?? null;

  const battingTeamId =
    innings === "1" ? selectedMatch?.team1Id : selectedMatch?.team2Id;
  const bowlingTeamId =
    innings === "1" ? selectedMatch?.team2Id : selectedMatch?.team1Id;

  const battingPlayers = players.filter((p) => p.teamId === battingTeamId);
  const bowlingPlayers = players.filter((p) => p.teamId === bowlingTeamId);

  const currentBalls = allBalls.get(matchId) ?? [];
  const inningsBalls = currentBalls.filter(
    (b) => b.innings.toString() === innings,
  );
  const legalBalls = inningsBalls.filter((b) => isLegalDelivery(b.outcome));
  const totalRuns = inningsBalls.reduce(
    (acc, b) => acc + getBallRuns(b.outcome),
    0,
  );
  const wickets = inningsBalls.filter((b) => isWicketOutcome(b.outcome)).length;
  const currentOverBalls = (() => {
    const completedOvers = Math.floor(legalBalls.length / 6);
    return inningsBalls.filter((b) => Number(b.over) === completedOvers);
  })();

  async function recordBall(outcome: BallRecord["outcome"]) {
    if (!matchId || !batsmanId || !bowlerId) {
      toast.error("Select match, batsman, and bowler first");
      return;
    }
    setSaving(true);
    try {
      const completedOvers = Math.floor(legalBalls.length / 6);
      const ball: BallRecord = {
        ballNumber: BigInt(currentBalls.length + 1),
        batsmanId: BigInt(batsmanId),
        over: BigInt(completedOvers),
        matchId: BigInt(matchId),
        innings: BigInt(innings),
        outcome,
        bowlerId: BigInt(bowlerId),
      };
      if (accessReady && actor && actor.addBallRecord) {
        await actor.addBallRecord(BigInt(matchId), ball);
        onBallAdded(matchId, ball);
        toast.success("Ball recorded");
      } else {
        // Local fallback: persist locally and update UI
        try {
          const key = `cricstats_demo_balls_${matchId}`;
          const stored = JSON.parse(localStorage.getItem(key) || "[]");
          stored.push({
            ballNumber: ball.ballNumber.toString(),
            batsmanId: ball.batsmanId.toString(),
            over: ball.over.toString(),
            matchId: ball.matchId.toString(),
            innings: ball.innings.toString(),
            outcome:
              outcome.__kind__ === "runs"
                ? { __kind__: "runs", runs: (outcome as any).runs.toString() }
                : outcome,
            bowlerId: ball.bowlerId.toString(),
          });
          localStorage.setItem(key, JSON.stringify(stored));
        } catch (_e) {
          // ignore storage errors
        }
        onBallAdded(matchId, ball);
        toast.success("Ball recorded (local)");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const display = msg.includes(":")
        ? msg.split(":").slice(1).join(":").trim()
        : msg;
      toast.error(display || "Failed to record ball");
    } finally {
      setSaving(false);
    }
  }

  function BallOutcomeBtn({
    label,
    onClick,
    color,
  }: { label: string; onClick: () => void; color: string }) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={saving}
        className="w-14 h-14 rounded-full font-bold text-lg transition-transform hover:scale-105 active:scale-95 disabled:opacity-50"
        style={{
          background: color,
          color: "white",
          border: "none",
          cursor: saving ? "not-allowed" : "pointer",
        }}
      >
        {label}
      </button>
    );
  }

  function getBallDotStyle(b: BallRecord): {
    bg: string;
    color: string;
    label: string;
  } {
    const k = b.outcome.__kind__;
    if (k === "wicket") return { bg: "#EF4444", color: "white", label: "W" };
    if (k === "lbw") return { bg: "#BE123C", color: "white", label: "LBW" };
    if (k === "wide") return { bg: "#F59E0B", color: "white", label: "Wd" };
    if (k === "noball") return { bg: "#8B5CF6", color: "white", label: "Nb" };
    const r =
      k === "runs" && b.outcome.__kind__ === "runs"
        ? Number((b.outcome as { __kind__: "runs"; runs: bigint }).runs)
        : 0;
    if (r === 0) return { bg: "#E5E7EB", color: "#6B7280", label: "0" };
    if (r === 4) return { bg: "#1E4E8C", color: "white", label: "4" };
    if (r === 6) return { bg: "#059669", color: "white", label: "6" };
    return { bg: "#F3F4F6", color: "#374151", label: String(r) };
  }

  return (
    <div className="space-y-6" data-ocid="live.page">
      {/* Config */}
      <div
        className="bg-white rounded-xl p-5"
        style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
      >
        <h3 className="font-semibold text-gray-800 mb-4">Match Setup</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <Label>Match</Label>
            <Select value={matchId} onValueChange={setMatchId}>
              <SelectTrigger className="mt-1" data-ocid="live.select">
                <SelectValue placeholder="Select match" />
              </SelectTrigger>
              <SelectContent>
                {activeMatches.length === 0 && (
                  <SelectItem value="none" disabled>
                    No active matches
                  </SelectItem>
                )}
                {activeMatches.map((m) => {
                  const t1 = teams.find((t) => t.id === m.team1Id);
                  const t2 = teams.find((t) => t.id === m.team2Id);
                  return (
                    <SelectItem key={m.id.toString()} value={m.id.toString()}>
                      {t1?.name ?? "?"} vs {t2?.name ?? "?"}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Innings</Label>
            <Select value={innings} onValueChange={setInnings}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1st Innings</SelectItem>
                <SelectItem value="2">2nd Innings</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Batsman on Strike</Label>
            <Select value={batsmanId} onValueChange={setBatsmanId}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Batsman" />
              </SelectTrigger>
              <SelectContent>
                {battingPlayers.map((p) => (
                  <SelectItem key={p.id.toString()} value={p.id.toString()}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Bowler</Label>
            <Select value={bowlerId} onValueChange={setBowlerId}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Bowler" />
              </SelectTrigger>
              <SelectContent>
                {bowlingPlayers.map((p) => {
                  const bStyle = (p as Player & { bowling_style?: string })
                    .bowling_style;
                  const isNonBowler =
                    p.role === PlayerRole.wicketKeeper ||
                    p.role === PlayerRole.captain;
                  const roleLabel =
                    p.role === PlayerRole.wicketKeeper
                      ? "Wicket Keeper"
                      : p.role === PlayerRole.captain
                        ? "Captain"
                        : null;
                  return (
                    <SelectItem key={p.id.toString()} value={p.id.toString()}>
                      <span className="flex flex-col leading-tight">
                        <span>{p.name}</span>
                        {bStyle && !isNonBowler && (
                          <span className="text-xs opacity-60">
                            {bowlingStyleLabel(bStyle)}
                          </span>
                        )}
                        {isNonBowler && roleLabel && (
                          <span className="text-xs opacity-60">
                            {roleLabel}
                          </span>
                        )}
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Live score display */}
      {matchId && (
        <div
          className="bg-white rounded-xl p-6"
          style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="live-badge text-xs px-2 py-1 rounded-full font-bold">
              ● LIVE
            </span>
            <span className="text-gray-600 font-medium text-sm">
              {teams.find((t) => t.id === battingTeamId)?.name ?? "Batting"} —
              Innings {innings}
            </span>
          </div>
          <div className="flex items-end gap-6 mb-6">
            <div>
              <p className="text-5xl font-black" style={{ color: "#1E4E8C" }}>
                {totalRuns}
                <span className="text-2xl text-gray-400">/{wickets}</span>
              </p>
              <p className="text-gray-500 text-sm mt-1">
                {formatOverDisplay(legalBalls.length)} overs
              </p>
            </div>
          </div>

          {/* Current over */}
          <div className="mb-6">
            <p className="text-xs font-medium text-gray-500 mb-2">This over:</p>
            <div className="flex gap-2 flex-wrap">
              {currentOverBalls.length === 0 && (
                <span className="text-gray-300 text-sm">No balls yet</span>
              )}
              {currentOverBalls.map((b, i) => {
                const style = getBallDotStyle(b);
                return (
                  <div
                    key={`${b.over}-${b.ballNumber}-${i}`}
                    className="ball-dot"
                    style={{
                      background: style.bg,
                      color: style.color,
                      borderColor: style.bg,
                    }}
                  >
                    {style.label}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ball outcome buttons */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-3">
              Record Ball Outcome:
            </p>
            <div className="flex gap-3 flex-wrap">
              <BallOutcomeBtn
                label="0"
                onClick={() => recordBall({ __kind__: "runs", runs: 0n })}
                color="#9CA3AF"
              />
              <BallOutcomeBtn
                label="1"
                onClick={() => recordBall({ __kind__: "runs", runs: 1n })}
                color="#6B7280"
              />
              <BallOutcomeBtn
                label="2"
                onClick={() => recordBall({ __kind__: "runs", runs: 2n })}
                color="#4B5563"
              />
              <BallOutcomeBtn
                label="3"
                onClick={() => recordBall({ __kind__: "runs", runs: 3n })}
                color="#374151"
              />
              <BallOutcomeBtn
                label="4"
                onClick={() => recordBall({ __kind__: "runs", runs: 4n })}
                color="#1E4E8C"
              />
              <BallOutcomeBtn
                label="6"
                onClick={() => recordBall({ __kind__: "runs", runs: 6n })}
                color="#059669"
              />
              <BallOutcomeBtn
                label="W"
                onClick={() => recordBall({ __kind__: "wicket", wicket: null })}
                color="#EF4444"
              />
              <BallOutcomeBtn
                label="LBW"
                onClick={() => recordBall({ __kind__: "lbw", lbw: null })}
                color="#BE123C"
              />
              <BallOutcomeBtn
                label="Wd"
                onClick={() => recordBall({ __kind__: "wide", wide: null })}
                color="#F59E0B"
              />
              <BallOutcomeBtn
                label="Nb"
                onClick={() => recordBall({ __kind__: "noball", noball: null })}
                color="#8B5CF6"
              />
            </div>
          </div>
        </div>
      )}

      {!matchId && (
        <div
          className="bg-white rounded-xl p-12 text-center"
          style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
          data-ocid="live.empty_state"
        >
          <Radio size={40} className="mx-auto mb-3 opacity-20" />
          <p className="text-gray-400">Select a match to start scoring</p>
        </div>
      )}
    </div>
  );
}

// ─── Player Stats Page ────────────────────────────────────────────────────────
function PlayerStatsPage({
  players,
  teams,
  allBalls,
}: {
  players: Player[];
  teams: Team[];
  allBalls: Map<string, BallRecord[]>;
}) {
  const battingStats = useMemo(() => {
    return players
      .map((p) => {
        let runs = 0;
        let ballsFaced = 0;
        let dots = 0;
        let singles = 0;
        let fours = 0;
        let sixes = 0;

        for (const [, matchBalls] of allBalls) {
          for (const b of matchBalls) {
            if (b.batsmanId === p.id) {
              if (isLegalDelivery(b.outcome)) {
                const r = getBallRuns(b.outcome);
                runs += r;
                ballsFaced++;
                if (r === 0) dots++;
                else if (r === 1) singles++;
                else if (r === 4) fours++;
                else if (r === 6) sixes++;
              }
            }
          }
        }
        const team = teams.find((t) => t.id === p.teamId);
        return {
          name: p.name,
          role: p.role,
          team: team?.name ?? "-",
          runs,
          ballsFaced,
          dots,
          singles,
          fours,
          sixes,
          strikeRate:
            ballsFaced > 0 ? ((runs / ballsFaced) * 100).toFixed(2) : "0.00",
        };
      })
      .sort((a, b) => b.runs - a.runs);
  }, [players, teams, allBalls]);

  const bowlingStats = useMemo(() => {
    return players
      .map((p) => {
        let wickets = 0;
        let lbwWickets = 0;
        let runsConceded = 0;
        let legalBalls = 0;
        for (const [, matchBalls] of allBalls) {
          for (const b of matchBalls) {
            if (b.bowlerId === p.id) {
              runsConceded += getBallRuns(b.outcome);
              if (isWicketOutcome(b.outcome)) wickets++;
              if (b.outcome.__kind__ === "lbw") lbwWickets++;
              if (isLegalDelivery(b.outcome)) legalBalls++;
            }
          }
        }
        const overs = legalBalls / 6;
        const team = teams.find((t) => t.id === p.teamId);
        const bStyle = (p as Player & { bowling_style?: string }).bowling_style;
        return {
          name: p.name,
          role: p.role,
          team: team?.name ?? "-",
          bowlingStyle: bStyle ?? null,
          wickets,
          lbwWickets,
          runsConceded,
          overs: formatOverDisplay(legalBalls),
          oversNum: overs,
          economy: overs > 0 ? (runsConceded / overs).toFixed(2) : "0.00",
        };
      })
      .sort((a, b) => b.wickets - a.wickets);
  }, [players, teams, allBalls]);

  function exportBatting() {
    exportToCsv(
      [
        "Player",
        "Team",
        "Runs",
        "Balls Faced",
        "Dots (0s)",
        "Singles (1s)",
        "Fours (4s)",
        "Sixes (6s)",
        "Strike Rate",
      ],
      battingStats.map((r) => [
        r.name,
        r.team,
        String(r.runs),
        String(r.ballsFaced),
        String(r.dots),
        String(r.singles),
        String(r.fours),
        String(r.sixes),
        r.strikeRate,
      ]),
      "batting-stats.csv",
    );
    toast.success("Batting stats exported!");
  }

  function exportBowling() {
    exportToCsv(
      [
        "Player",
        "Team",
        "Wickets",
        "LBW Wkts",
        "Runs Conceded",
        "Overs",
        "Economy",
      ],
      bowlingStats.map((r) => [
        r.name,
        r.team,
        String(r.wickets),
        String(r.lbwWickets),
        String(r.runsConceded),
        r.overs,
        r.economy,
      ]),
      "bowling-stats.csv",
    );
    toast.success("Bowling stats exported!");
  }

  return (
    <div className="space-y-4" data-ocid="stats.page">
      <Tabs defaultValue="batting">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="batting" data-ocid="stats.batting.tab">
              Batting
            </TabsTrigger>
            <TabsTrigger value="bowling" data-ocid="stats.bowling.tab">
              Bowling
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Batting Tab */}
        <TabsContent value="batting" className="mt-4">
          <div
            className="bg-white rounded-xl overflow-hidden"
            style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
          >
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">
                Batting Statistics
              </h3>
              <Button
                size="sm"
                variant="outline"
                onClick={exportBatting}
                data-ocid="stats.batting.button"
              >
                <Download size={14} className="mr-1" /> Export CSV
              </Button>
            </div>
            {battingStats.length === 0 ? (
              <div
                className="text-center py-16 text-gray-400"
                data-ocid="stats.batting.empty_state"
              >
                No batting data available
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow style={{ background: "#F8FAFC" }}>
                    <TableHead>#</TableHead>
                    <TableHead>Player</TableHead>
                    <TableHead>Team</TableHead>
                    <TableHead>Runs</TableHead>
                    <TableHead>Balls</TableHead>
                    <TableHead>Dots (0s)</TableHead>
                    <TableHead>1s</TableHead>
                    <TableHead>4s</TableHead>
                    <TableHead>6s</TableHead>
                    <TableHead>SR</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {battingStats.map((p, i) => (
                    <TableRow
                      key={p.name}
                      data-ocid={`stats.batting.item.${i + 1}`}
                    >
                      <TableCell className="text-gray-400 text-sm font-medium">
                        {i + 1}
                      </TableCell>
                      <TableCell className="font-medium">
                        <span className="flex items-center gap-1.5">
                          {p.name}
                          {p.role === PlayerRole.wicketKeeper && (
                            <span
                              className="text-xs px-1.5 py-0.5 rounded-full font-medium"
                              style={{
                                background: "rgba(6,182,212,0.12)",
                                color: "#0891B2",
                              }}
                            >
                              WK
                            </span>
                          )}
                          {p.role === PlayerRole.captain && (
                            <span
                              className="text-xs px-1.5 py-0.5 rounded-full font-medium"
                              style={{
                                background: "rgba(245,158,11,0.15)",
                                color: "#B45309",
                              }}
                            >
                              ★ C
                            </span>
                          )}
                        </span>
                      </TableCell>
                      <TableCell className="text-gray-500 text-sm">
                        {p.team}
                      </TableCell>
                      <TableCell
                        className="font-bold text-base"
                        style={{ color: "#1E4E8C" }}
                      >
                        {p.runs}
                      </TableCell>
                      <TableCell className="text-gray-600 font-medium">
                        {p.ballsFaced}
                      </TableCell>
                      <TableCell className="text-gray-500 font-medium">
                        {p.dots}
                      </TableCell>
                      <TableCell className="text-gray-600 font-medium">
                        {p.singles}
                      </TableCell>
                      <TableCell className="font-bold text-blue-700">
                        {p.fours}
                      </TableCell>
                      <TableCell className="font-bold text-amber-600">
                        {p.sixes}
                      </TableCell>
                      <TableCell className="text-gray-700 font-medium">
                        {p.strikeRate}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>

        {/* Bowling Tab */}
        <TabsContent value="bowling" className="mt-4">
          <div
            className="bg-white rounded-xl overflow-hidden"
            style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
          >
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">
                Bowling Statistics
              </h3>
              <Button
                size="sm"
                variant="outline"
                onClick={exportBowling}
                data-ocid="stats.bowling.button"
              >
                <Download size={14} className="mr-1" /> Export CSV
              </Button>
            </div>
            {bowlingStats.length === 0 ? (
              <div
                className="text-center py-16 text-gray-400"
                data-ocid="stats.bowling.empty_state"
              >
                No bowling data available
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow style={{ background: "#F8FAFC" }}>
                    <TableHead>#</TableHead>
                    <TableHead>Player</TableHead>
                    <TableHead>Style</TableHead>
                    <TableHead>Team</TableHead>
                    <TableHead>Wickets</TableHead>
                    <TableHead>LBW Wkts</TableHead>
                    <TableHead>Runs</TableHead>
                    <TableHead>Overs</TableHead>
                    <TableHead>Economy</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bowlingStats.map((p, i) => (
                    <TableRow
                      key={p.name}
                      data-ocid={`stats.bowling.item.${i + 1}`}
                    >
                      <TableCell className="text-gray-400 text-sm font-medium">
                        {i + 1}
                      </TableCell>
                      <TableCell className="font-medium">
                        <span className="flex items-center gap-1.5">
                          {p.name}
                          {p.role === PlayerRole.wicketKeeper && (
                            <span
                              className="text-xs px-1.5 py-0.5 rounded-full font-medium"
                              style={{
                                background: "rgba(6,182,212,0.12)",
                                color: "#0891B2",
                              }}
                            >
                              WK
                            </span>
                          )}
                          {p.role === PlayerRole.captain && (
                            <span
                              className="text-xs px-1.5 py-0.5 rounded-full font-medium"
                              style={{
                                background: "rgba(245,158,11,0.15)",
                                color: "#B45309",
                              }}
                            >
                              ★ C
                            </span>
                          )}
                        </span>
                      </TableCell>
                      <TableCell>
                        {p.bowlingStyle ? (
                          <span
                            className="text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap"
                            style={{
                              background: "rgba(139,92,246,0.1)",
                              color: "#6D28D9",
                            }}
                          >
                            {bowlingStyleLabel(p.bowlingStyle)}
                          </span>
                        ) : (
                          <span className="text-gray-300 text-xs">
                            {"\u2014"}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-gray-500 text-sm">
                        {p.team}
                      </TableCell>
                      <TableCell
                        className="font-bold"
                        style={{ color: "#EF4444" }}
                      >
                        {p.wickets}
                      </TableCell>
                      <TableCell className="font-bold text-rose-600">
                        {p.lbwWickets}
                      </TableCell>
                      <TableCell className="text-gray-600">
                        {p.runsConceded}
                      </TableCell>
                      <TableCell className="text-gray-600">{p.overs}</TableCell>
                      <TableCell className="text-gray-600">
                        {p.economy}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── AI Hawk-Eye LBW Analyzer Component ──────────────────────────────────────

function HawkEyeLbwPage() {
  return (
    <div className="space-y-6" data-ocid="hawkeye.page">
      {/* Header Banner */}
      <div
        className="rounded-2xl p-6 text-white relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2"
              style={{ background: "rgba(16,185,129,0.2)", color: "#34D399" }}
            >
              <Eye size={14} /> AI DRS Hawk-Eye System
            </span>
            <h2 className="text-2xl font-black text-white">
              3D Ball Tracking & LBW Decision System
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Professional WebGL 3D DRS Ball Tracking System matching TV
              broadcast Hawk-Eye with Three.js, 150+ point CatmullRomCurve3
              trajectory arcs, 5 camera views, and stump hit physics.
            </p>
          </div>
        </div>
      </div>

      {/* Three.js WebGL 3D DRS Engine */}
      <ThreeDrsCanvas />
    </div>
  );
}

// ─── 360° Analytics Suite Component ──────────────────────────────────────────
const WAGON_SECTORS = [
  {
    name: "Fine Leg",
    angle: 22.5,
    runsPct: 12,
    boundaries: 4,
    color: "#10B981",
  },
  {
    name: "Square Leg",
    angle: 67.5,
    runsPct: 18,
    boundaries: 7,
    color: "#3B82F6",
  },
  {
    name: "Mid Wicket",
    angle: 112.5,
    runsPct: 24,
    boundaries: 11,
    color: "#8B5CF6",
  },
  {
    name: "Long On",
    angle: 157.5,
    runsPct: 15,
    boundaries: 6,
    color: "#F59E0B",
  },
  {
    name: "Long Off",
    angle: 202.5,
    runsPct: 14,
    boundaries: 5,
    color: "#EC4899",
  },
  { name: "Cover", angle: 247.5, runsPct: 9, boundaries: 3, color: "#06B6D4" },
  { name: "Point", angle: 292.5, runsPct: 5, boundaries: 1, color: "#64748B" },
  {
    name: "Third Man",
    angle: 337.5,
    runsPct: 3,
    boundaries: 1,
    color: "#94A3B8",
  },
];

const PITCH_ZONES = [
  { label: "Yorker Length", pct: 15, color: "#EF4444" },
  { label: "Full Length", pct: 32, color: "#3B82F6" },
  { label: "Good Length", pct: 41, color: "#10B981" },
  { label: "Short / Bouncer", pct: 12, color: "#F59E0B" },
];

function Analytics360Page({
  players,
  teams,
}: { players: Player[]; teams: Team[] }) {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(
    players[0]?.id.toString() ?? "101",
  );
  const [activeSector, setActiveSector] = useState<string | null>(null);

  const selectedPlayer =
    players.find((p) => p.id.toString() === selectedPlayerId) ?? players[0];
  const playerTeam = teams.find((t) => t.id === selectedPlayer?.teamId);

  const radarData = useMemo(() => {
    // Generate skill radar metrics based on player role
    const isCaptain = selectedPlayer?.role === PlayerRole.captain;
    const isWk = selectedPlayer?.role === PlayerRole.wicketKeeper;
    const isBowler = selectedPlayer?.role === PlayerRole.bowler;
    const isAllrounder = selectedPlayer?.role === PlayerRole.allrounder;

    return [
      {
        subject: "Power Hitting",
        score: isBowler ? 45 : isAllrounder ? 82 : 92,
      },
      { subject: "Strike Rotation", score: isWk ? 88 : 84 },
      { subject: "Pace Control", score: isBowler ? 94 : 68 },
      { subject: "Spin Control", score: isBowler ? 90 : 86 },
      { subject: "Boundary %", score: isBowler ? 38 : 89 },
      { subject: "Clutch Rating", score: isCaptain ? 96 : 85 },
    ];
  }, [selectedPlayer]);

  return (
    <div className="space-y-6" data-ocid="analytics360.page">
      {/* Top Banner */}
      <div
        className="rounded-2xl p-6 text-white relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0B1B3A 0%, #1E4E8C 100%)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2"
              style={{ background: "rgba(255,255,255,0.15)", color: "#93C5FD" }}
            >
              <Compass size={14} /> 360° Visual Analytics
            </span>
            <h2 className="text-2xl font-black text-white">
              360° Player & Field Shot Radar
            </h2>
            <p className="text-blue-100 text-sm mt-1 max-w-2xl">
              Inspect 360° wagon wheel shot directions, boundary hit angles,
              pitch length delivery clusters, and player performance radar
              metrics.
            </p>
          </div>

          {/* Player Selector Dropdown */}
          <div className="w-64 bg-white/10 backdrop-blur border border-white/20 p-2 rounded-xl">
            <span className="text-xs text-blue-200 block mb-1 font-medium">
              Select Player for 360° Analysis:
            </span>
            <Select
              value={selectedPlayerId}
              onValueChange={setSelectedPlayerId}
            >
              <SelectTrigger className="bg-white text-gray-900 border-none h-9 font-medium text-xs">
                <SelectValue placeholder="Select player" />
              </SelectTrigger>
              <SelectContent>
                {players.map((p) => (
                  <SelectItem key={p.id.toString()} value={p.id.toString()}>
                    {p.name} (
                    {teams.find((t) => t.id === p.teamId)?.name ?? "Free Agent"}
                    )
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: 360 Wagon Wheel SVG Field */}
        <div className="lg:col-span-7 space-y-6">
          <div
            className="bg-white rounded-xl p-6 border border-gray-200"
            style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                  <Target size={20} className="text-emerald-600" />
                  360° Field Shot Radar & Wagon Wheel
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Showing 360° shot directions for{" "}
                  {selectedPlayer?.name ?? "Player"} (
                  {playerTeam?.name ?? "Team"})
                </p>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 bg-emerald-50 text-emerald-700 font-bold rounded-full border border-emerald-200">
                360° STADIUM FIELD
              </span>
            </div>

            {/* Circular Stadium Field SVG */}
            <div className="relative aspect-square max-w-md mx-auto my-4 bg-emerald-900/10 rounded-full p-4 border-4 border-emerald-600/30 flex items-center justify-center shadow-inner overflow-hidden">
              {/* Grass Field Pattern */}
              <div
                className="absolute inset-2 rounded-full border border-emerald-500/20"
                style={{
                  background:
                    "radial-gradient(circle, #059669 0%, #047857 70%, #064E3B 100%)",
                }}
              />

              {/* Pitch Rect in Center */}
              <div className="absolute w-6 h-20 bg-amber-200/90 border border-amber-400 rounded-sm z-10 shadow-sm flex flex-col justify-between p-0.5">
                <div className="w-full h-1 bg-amber-700 rounded-full" />
                <div className="w-full h-1 bg-amber-700 rounded-full" />
              </div>

              {/* 360 Degree Sector Lines & Shot Trajectories */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-auto z-20"
                viewBox="0 0 400 400"
              >
                <title>360 Degree Wagon Wheel Field Overlay</title>
                {/* Outer boundary ring */}
                <circle
                  cx="200"
                  cy="200"
                  r="180"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  opacity="0.4"
                />

                {/* 360 Radial sector lines & vectors */}
                {WAGON_SECTORS.map((sec) => {
                  const rad = (sec.angle - 90) * (Math.PI / 180);
                  const x2 = 200 + 175 * Math.cos(rad);
                  const y2 = 200 + 175 * Math.sin(rad);
                  const isHovered = activeSector === sec.name;

                  return (
                    <g
                      key={sec.name}
                      className="cursor-pointer transition-opacity hover:opacity-100"
                      onMouseEnter={() => setActiveSector(sec.name)}
                      onMouseLeave={() => setActiveSector(null)}
                    >
                      {/* Shot Trajectory Ray */}
                      <line
                        x1="200"
                        y1="200"
                        x2={x2}
                        y2={y2}
                        stroke={sec.color}
                        strokeWidth={isHovered ? "4" : "2"}
                        opacity={isHovered ? "1" : "0.75"}
                      />
                      {/* End Boundary Marker */}
                      <circle
                        cx={x2}
                        cy={y2}
                        r={isHovered ? 8 : 5}
                        fill={sec.color}
                        stroke="white"
                        strokeWidth="2"
                      />
                      {/* Label */}
                      <text
                        x={200 + 140 * Math.cos(rad)}
                        y={200 + 140 * Math.sin(rad)}
                        fill="white"
                        fontSize="9"
                        fontWeight="bold"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontFamily="sans-serif"
                      >
                        {sec.name} ({sec.runsPct}%)
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Sector Breakdown Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              {WAGON_SECTORS.map((sec) => (
                <div
                  key={sec.name}
                  onMouseEnter={() => setActiveSector(sec.name)}
                  onMouseLeave={() => setActiveSector(null)}
                  className={`p-2.5 rounded-lg border text-xs transition-all ${
                    activeSector === sec.name
                      ? "border-emerald-600 bg-emerald-50 shadow-sm"
                      : "border-gray-100 bg-slate-50/60 hover:border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-gray-800">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: sec.color }}
                      />
                      {sec.name}
                    </span>
                    <span className="text-emerald-700">{sec.runsPct}%</span>
                  </div>
                  <p className="text-gray-500 text-[11px] mt-1">
                    {sec.boundaries} Boundaries (4s/6s)
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Pitch Heatmap & 360 Radar Chart */}
        <div className="lg:col-span-5 space-y-6">
          {/* 360 Player Performance Skill Radar */}
          <div
            className="bg-white rounded-xl p-6 border border-gray-200"
            style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
          >
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                  <Layers size={18} className="text-purple-600" />
                  360° Player Performance Radar
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Multi-dimensional skill rating for {selectedPlayer?.name}
                </p>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart
                  cx="50%"
                  cy="50%"
                  outerRadius="80%"
                  data={radarData}
                >
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: "#475569", fontSize: 11, fontWeight: 600 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    stroke="#CBD5E1"
                  />
                  <Radar
                    name={selectedPlayer?.name ?? "Player"}
                    dataKey="score"
                    stroke="#8B5CF6"
                    fill="#8B5CF6"
                    fillOpacity={0.4}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 360 Pitch Length & Line Heatmap */}
          <div
            className="bg-white rounded-xl p-6 border border-gray-200"
            style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
          >
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                  <Maximize2 size={18} className="text-blue-600" />
                  360° Pitch Delivery Zone Heatmap
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Length & line placement breakdown
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {PITCH_ZONES.map((zone) => (
                <div key={zone.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-gray-700">
                    <span>{zone.label}</span>
                    <span style={{ color: zone.color }}>{zone.pct}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${zone.pct}%`,
                        background: zone.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page Title Map ───────────────────────────────────────────────────────────
const PAGE_TITLES: Record<Page, string> = {
  dashboard: "Dashboard",
  teams: "Teams",
  players: "Players",
  matches: "Match Hub",
  live: "Live Scoring",
  stats: "Player Stats",
  hawkeye: "AI Hawk-Eye LBW Analyzer",
  analytics360: "360° Cricket Analytics Suite",
};

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const { actor, isFetching: actorFetching } = useActor();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [page, setPage] = useState<Page>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  // Track whether _initializeAccessControl() has completed so form handlers
  // can wait for it before calling any write method.
  const [accessReady, setAccessReady] = useState(false);

  // Data state
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [matches, setMatches] = useState<CricketMatch[]>([]);
  const [allBalls, setAllBalls] = useState<Map<string, BallRecord[]>>(
    new Map(),
  );
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    if (!actor) return;
    setLoading(true);
    try {
      const [teamsData, playersData, matchesData] = await Promise.all([
        actor.getAllTeams(),
        actor.getAllPlayers(),
        actor.getAllMatches(),
      ]);
      setTeams(teamsData);
      setPlayers(playersData);
      setMatches(matchesData);

      // Load balls for all matches in parallel
      const ballResults = await Promise.all(
        matchesData.map(async (m) => {
          const balls = await actor.getBallsForMatch(m.id);
          return [m.id.toString(), balls] as [string, BallRecord[]];
        }),
      );
      setAllBalls(new Map(ballResults));
    } catch (_err) {
      console.error("Failed to load data", _err);
    } finally {
      setLoading(false);
    }
  }, [actor]);

  // Local demo seed (used when backend is unavailable or on initial load)
  const seedDemoTeams = useCallback(() => {
    const demoTeams: Team[] = [
      {
        id: BigInt(1),
        name: "Chennai Super Kings (CSK)",
        playerIds: [101n, 102n, 103n, 104n, 105n],
      },
      {
        id: BigInt(2),
        name: "Mumbai Indians (MI)",
        playerIds: [201n, 202n, 203n, 204n, 205n],
      },
      {
        id: BigInt(3),
        name: "Royal Challengers Bangalore (RCB)",
        playerIds: [301n, 302n, 303n, 304n, 305n],
      },
      {
        id: BigInt(4),
        name: "Kolkata Knight Riders (KKR)",
        playerIds: [401n, 402n, 403n, 404n, 405n],
      },
      {
        id: BigInt(5),
        name: "India XI",
        playerIds: [501n, 502n, 503n, 504n, 505n],
      },
      {
        id: BigInt(6),
        name: "Australia XI",
        playerIds: [601n, 602n, 603n, 604n, 605n],
      },
    ];

    const demoPlayers: Player[] = [
      // CSK
      {
        id: 101n,
        name: "MS Dhoni",
        role: PlayerRole.captain,
        teamId: 1n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      {
        id: 102n,
        name: "Ruturaj Gaikwad",
        role: PlayerRole.batsman,
        teamId: 1n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      {
        id: 103n,
        name: "Ravindra Jadeja",
        role: PlayerRole.allrounder,
        teamId: 1n,
        player_status: PlayerStatus.active,
        bowling_style: "leftArmSpin" as any,
      },
      {
        id: 104n,
        name: "Matheesha Pathirana",
        role: PlayerRole.bowler,
        teamId: 1n,
        player_status: PlayerStatus.active,
        bowling_style: "fastBowler" as any,
      },
      {
        id: 105n,
        name: "Shivam Dube",
        role: PlayerRole.allrounder,
        teamId: 1n,
        player_status: PlayerStatus.active,
        bowling_style: "mediumPacer" as any,
      },
      // MI
      {
        id: 201n,
        name: "Rohit Sharma",
        role: PlayerRole.batsman,
        teamId: 2n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      {
        id: 202n,
        name: "Jasprit Bumrah",
        role: PlayerRole.bowler,
        teamId: 2n,
        player_status: PlayerStatus.active,
        bowling_style: "fastBowler" as any,
      },
      {
        id: 203n,
        name: "Suryakumar Yadav",
        role: PlayerRole.batsman,
        teamId: 2n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      {
        id: 204n,
        name: "Hardik Pandya",
        role: PlayerRole.captain,
        teamId: 2n,
        player_status: PlayerStatus.active,
        bowling_style: "mediumPacer" as any,
      },
      {
        id: 205n,
        name: "Piyush Chawla",
        role: PlayerRole.bowler,
        teamId: 2n,
        player_status: PlayerStatus.active,
        bowling_style: "legSpinner" as any,
      },
      // RCB
      {
        id: 301n,
        name: "Virat Kohli",
        role: PlayerRole.batsman,
        teamId: 3n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      {
        id: 302n,
        name: "Faf du Plessis",
        role: PlayerRole.captain,
        teamId: 3n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      {
        id: 303n,
        name: "Glenn Maxwell",
        role: PlayerRole.allrounder,
        teamId: 3n,
        player_status: PlayerStatus.active,
        bowling_style: "offSpinner" as any,
      },
      {
        id: 304n,
        name: "Mohammed Siraj",
        role: PlayerRole.bowler,
        teamId: 3n,
        player_status: PlayerStatus.active,
        bowling_style: "fastBowler" as any,
      },
      {
        id: 305n,
        name: "Rajat Patidar",
        role: PlayerRole.batsman,
        teamId: 3n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      // KKR
      {
        id: 401n,
        name: "Shreyas Iyer",
        role: PlayerRole.captain,
        teamId: 4n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      {
        id: 402n,
        name: "Andre Russell",
        role: PlayerRole.allrounder,
        teamId: 4n,
        player_status: PlayerStatus.active,
        bowling_style: "fastBowler" as any,
      },
      {
        id: 403n,
        name: "Rinku Singh",
        role: PlayerRole.batsman,
        teamId: 4n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      {
        id: 404n,
        name: "Varun Chakaravarthy",
        role: PlayerRole.bowler,
        teamId: 4n,
        player_status: PlayerStatus.active,
        bowling_style: "legSpinner" as any,
      },
      {
        id: 405n,
        name: "Sunil Narine",
        role: PlayerRole.allrounder,
        teamId: 4n,
        player_status: PlayerStatus.active,
        bowling_style: "offSpinner" as any,
      },
      // India XI
      {
        id: 501n,
        name: "Shubman Gill",
        role: PlayerRole.batsman,
        teamId: 5n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      {
        id: 502n,
        name: "KL Rahul",
        role: PlayerRole.wicketKeeper,
        teamId: 5n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      {
        id: 503n,
        name: "Kuldeep Yadav",
        role: PlayerRole.bowler,
        teamId: 5n,
        player_status: PlayerStatus.active,
        bowling_style: "leftArmSpin" as any,
      },
      {
        id: 504n,
        name: "Yuzvendra Chahal",
        role: PlayerRole.bowler,
        teamId: 5n,
        player_status: PlayerStatus.active,
        bowling_style: "legSpinner" as any,
      },
      {
        id: 505n,
        name: "Axar Patel",
        role: PlayerRole.allrounder,
        teamId: 5n,
        player_status: PlayerStatus.active,
        bowling_style: "leftArmSpin" as any,
      },
      // Australia XI
      {
        id: 601n,
        name: "Pat Cummins",
        role: PlayerRole.captain,
        teamId: 6n,
        player_status: PlayerStatus.active,
        bowling_style: "fastBowler" as any,
      },
      {
        id: 602n,
        name: "Travis Head",
        role: PlayerRole.batsman,
        teamId: 6n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      {
        id: 603n,
        name: "Steve Smith",
        role: PlayerRole.batsman,
        teamId: 6n,
        player_status: PlayerStatus.active,
        bowling_style: undefined,
      },
      {
        id: 604n,
        name: "Mitchell Starc",
        role: PlayerRole.bowler,
        teamId: 6n,
        player_status: PlayerStatus.active,
        bowling_style: "leftArmFast" as any,
      },
      {
        id: 605n,
        name: "Adam Zampa",
        role: PlayerRole.bowler,
        teamId: 6n,
        player_status: PlayerStatus.active,
        bowling_style: "legSpinner" as any,
      },
    ];

    const demoMatches: CricketMatch[] = [
      {
        id: 1001n,
        team1Id: 1n,
        team2Id: 2n,
        format: MatchFormat.t20,
        date: "2026-08-01",
        status: MatchStatus.completed,
      },
      {
        id: 1002n,
        team1Id: 3n,
        team2Id: 4n,
        format: MatchFormat.over18,
        date: "2026-08-05",
        status: MatchStatus.live,
      },
      {
        id: 1003n,
        team1Id: 5n,
        team2Id: 6n,
        format: MatchFormat.odi,
        date: "2026-08-10",
        status: MatchStatus.upcoming,
      },
      {
        id: 1004n,
        team1Id: 1n,
        team2Id: 3n,
        format: MatchFormat.test,
        date: "2026-07-25",
        status: MatchStatus.completed,
      },
      {
        id: 1005n,
        team1Id: 2n,
        team2Id: 4n,
        format: MatchFormat.over18,
        date: "2026-08-12",
        status: MatchStatus.upcoming,
      },
    ];

    const demoBalls: BallRecord[] = [
      {
        ballNumber: 1n,
        matchId: 1002n,
        innings: 1n,
        over: 0n,
        batsmanId: 301n,
        bowlerId: 404n,
        outcome: { __kind__: "runs", runs: 4n },
      },
      {
        ballNumber: 2n,
        matchId: 1002n,
        innings: 1n,
        over: 0n,
        batsmanId: 301n,
        bowlerId: 404n,
        outcome: { __kind__: "runs", runs: 6n },
      },
      {
        ballNumber: 3n,
        matchId: 1002n,
        innings: 1n,
        over: 0n,
        batsmanId: 301n,
        bowlerId: 404n,
        outcome: { __kind__: "runs", runs: 1n },
      },
      {
        ballNumber: 4n,
        matchId: 1002n,
        innings: 1n,
        over: 0n,
        batsmanId: 302n,
        bowlerId: 404n,
        outcome: { __kind__: "lbw", lbw: null },
      },
      {
        ballNumber: 5n,
        matchId: 1002n,
        innings: 1n,
        over: 0n,
        batsmanId: 303n,
        bowlerId: 404n,
        outcome: { __kind__: "runs", runs: 2n },
      },
      {
        ballNumber: 6n,
        matchId: 1002n,
        innings: 1n,
        over: 0n,
        batsmanId: 303n,
        bowlerId: 404n,
        outcome: { __kind__: "runs", runs: 4n },
      },
      {
        ballNumber: 7n,
        matchId: 1002n,
        innings: 1n,
        over: 1n,
        batsmanId: 301n,
        bowlerId: 402n,
        outcome: { __kind__: "runs", runs: 6n },
      },
      {
        ballNumber: 8n,
        matchId: 1002n,
        innings: 1n,
        over: 1n,
        batsmanId: 301n,
        bowlerId: 402n,
        outcome: { __kind__: "runs", runs: 1n },
      },
    ];

    setTeams(demoTeams);
    setPlayers(demoPlayers);
    setMatches(demoMatches);

    const ballsMap = new Map<string, BallRecord[]>();
    ballsMap.set("1002", demoBalls);
    setAllBalls(ballsMap);

    try {
      localStorage.setItem(
        "cricstats_demo_teams",
        JSON.stringify(
          demoTeams.map((t) => ({
            id: t.id.toString(),
            name: t.name,
            playerIds: t.playerIds.map(String),
          })),
        ),
      );
      localStorage.setItem(
        "cricstats_demo_players",
        JSON.stringify(
          demoPlayers.map((p) => ({
            id: p.id.toString(),
            name: p.name,
            role: p.role,
            teamId: p.teamId.toString(),
            bowling_style: p.bowling_style ?? null,
            player_status: p.player_status,
          })),
        ),
      );
      localStorage.setItem(
        "cricstats_demo_matches",
        JSON.stringify(
          demoMatches.map((m) => ({
            id: m.id.toString(),
            team1Id: m.team1Id.toString(),
            team2Id: m.team2Id.toString(),
            format: m.format,
            date: m.date,
            status: m.status,
          })),
        ),
      );
      localStorage.setItem(
        "cricstats_demo_balls_1002",
        JSON.stringify(
          demoBalls.map((b) => ({
            ballNumber: b.ballNumber.toString(),
            batsmanId: b.batsmanId.toString(),
            over: b.over.toString(),
            matchId: b.matchId.toString(),
            innings: b.innings.toString(),
            outcome:
              b.outcome.__kind__ === "runs"
                ? { __kind__: "runs", runs: (b.outcome as any).runs.toString() }
                : b.outcome,
            bowlerId: b.bowlerId.toString(),
          })),
        ),
      );
    } catch (_e) {}
  }, []);

  // Load demo data from localStorage
  const loadLocalData = useCallback(() => {
    try {
      const teamsRaw = JSON.parse(
        localStorage.getItem("cricstats_demo_teams") || "null",
      );
      if (!teamsRaw || !Array.isArray(teamsRaw) || teamsRaw.length === 0) {
        seedDemoTeams();
        return;
      }
      const playersRaw = JSON.parse(
        localStorage.getItem("cricstats_demo_players") || "null",
      );
      const matchesRaw = JSON.parse(
        localStorage.getItem("cricstats_demo_matches") || "null",
      );
      const ballsMap: Map<string, BallRecord[]> = new Map();
      if (matchesRaw && Array.isArray(matchesRaw)) {
        for (const m of matchesRaw) {
          const key = `cricstats_demo_balls_${m.id}`;
          const ballsRaw = JSON.parse(localStorage.getItem(key) || "[]");
          const parsedBalls: BallRecord[] = ballsRaw.map((b: any) => ({
            ballNumber: BigInt(b.ballNumber),
            batsmanId: BigInt(b.batsmanId),
            over: BigInt(b.over),
            matchId: BigInt(b.matchId),
            innings: BigInt(b.innings),
            outcome:
              b.outcome.__kind__ === "runs"
                ? { __kind__: "runs", runs: BigInt(b.outcome.runs) }
                : b.outcome,
            bowlerId: BigInt(b.bowlerId),
          }));
          ballsMap.set(m.id, parsedBalls);
        }
      }
      if (teamsRaw && Array.isArray(teamsRaw)) {
        const t = teamsRaw.map((tt: any) => ({
          id: BigInt(tt.id),
          name: tt.name,
          playerIds: (tt.playerIds || []).map((x: any) => BigInt(x)),
        }));
        setTeams(t);
      }
      if (playersRaw && Array.isArray(playersRaw)) {
        const p = playersRaw.map((pp: any) => ({
          id: BigInt(pp.id),
          name: pp.name,
          role: pp.role as PlayerRole,
          teamId: BigInt(pp.teamId),
          player_status: (pp.player_status as any) || PlayerStatus.active,
          bowling_style: pp.bowling_style ?? undefined,
        }));
        setPlayers(p as Player[]);
      }
      if (matchesRaw && Array.isArray(matchesRaw)) {
        const m = matchesRaw.map((mm: any) => ({
          id: BigInt(mm.id),
          team1Id: BigInt(mm.team1Id),
          team2Id: BigInt(mm.team2Id),
          format: mm.format as MatchFormat,
          date: mm.date,
          status: (mm.status as MatchStatus) || MatchStatus.upcoming,
        }));
        setMatches(m as CricketMatch[]);
      }
      setAllBalls(ballsMap);
    } catch (_e) {
      console.error("Failed to load local demo data", _e);
      seedDemoTeams();
    }
  }, [seedDemoTeams]);

  // Enhanced loadData: try backend, fallback to local demo data
  const loadDataOrLocal = useCallback(async () => {
    if (!actor) {
      loadLocalData();
      return;
    }
    setLoading(true);
    try {
      await loadData();
    } catch (_err) {
      console.warn(
        "Backend load failed, falling back to local demo data",
        _err,
      );
      loadLocalData();
    } finally {
      setLoading(false);
    }
  }, [actor, loadData, loadLocalData]);

  const createPlayerLocal = useCallback(
    (
      name: string,
      role: PlayerRole,
      teamId: bigint,
      bowling_style?: string | null,
    ) => {
      const id = BigInt(Date.now());
      const newPlayer: Player = {
        id,
        name,
        role: role as PlayerRole,
        teamId,
        player_status: PlayerStatus.active,
        bowling_style: bowling_style as any,
      } as any;
      setPlayers((prev) => [...prev, newPlayer]);
      setTeams((prev) =>
        prev.map((t) =>
          t.id === teamId ? { ...t, playerIds: [...t.playerIds, id] } : t,
        ),
      );
      try {
        const stored = JSON.parse(
          localStorage.getItem("cricstats_demo_players") || "[]",
        );
        stored.push({
          id: id.toString(),
          name,
          role,
          teamId: teamId.toString(),
          bowling_style: bowling_style ?? null,
          player_status: "active",
        });
        localStorage.setItem("cricstats_demo_players", JSON.stringify(stored));
      } catch (_e) {
        // ignore
      }
    },
    [],
  );

  const createMatchLocal = useCallback(
    (team1Id: bigint, team2Id: bigint, format: MatchFormat, date: string) => {
      const id = BigInt(Date.now());
      const m: CricketMatch = {
        id,
        team1Id,
        team2Id,
        format,
        date,
        status: MatchStatus.upcoming,
      } as any;
      setMatches((prev) => [m, ...prev]);
      try {
        const stored = JSON.parse(
          localStorage.getItem("cricstats_demo_matches") || "[]",
        );
        stored.unshift({
          id: id.toString(),
          team1Id: team1Id.toString(),
          team2Id: team2Id.toString(),
          format,
          date,
          status: "upcoming",
        });
        localStorage.setItem("cricstats_demo_matches", JSON.stringify(stored));
      } catch (_e) {
        // ignore
      }
    },
    [],
  );

  const createTeamLocal = useCallback((name: string) => {
    const id = BigInt(Date.now());
    const newTeam: Team = { id, name, playerIds: [] };
    setTeams((prev) => [...prev, newTeam]);
    try {
      const stored = JSON.parse(
        localStorage.getItem("cricstats_demo_teams") || "[]",
      );
      stored.push({
        id: id.toString(),
        name,
        playerIds: [],
      });
      localStorage.setItem("cricstats_demo_teams", JSON.stringify(stored));
    } catch (_e) {
      // ignore
    }
  }, []);

  const updatePlayerLocal = useCallback(
    (
      id: bigint,
      name: string,
      role: PlayerRole,
      bowling_style?: string | null,
      player_status?: string | null,
    ) => {
      setPlayers((prev) =>
        prev.map((p) =>
          p.id === id
            ? ({
                ...p,
                name,
                role,
                bowling_style: (bowling_style as any) ?? p.bowling_style,
                player_status: (player_status as any) ?? p.player_status,
              } as Player)
            : p,
        ),
      );
      try {
        const stored: any[] = JSON.parse(
          localStorage.getItem("cricstats_demo_players") || "[]",
        );
        const updated = stored.map((p) =>
          p.id === id.toString()
            ? {
                ...p,
                name,
                role,
                bowling_style: bowling_style ?? null,
                player_status: player_status ?? "active",
              }
            : p,
        );
        localStorage.setItem("cricstats_demo_players", JSON.stringify(updated));
      } catch (_e) {
        // ignore
      }
    },
    [],
  );

  const deletePlayerLocal = useCallback((id: bigint) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
    setTeams((prev) =>
      prev.map((t) => ({
        ...t,
        playerIds: t.playerIds.filter((pid) => pid !== id),
      })),
    );
    try {
      const storedPlayers: any[] = JSON.parse(
        localStorage.getItem("cricstats_demo_players") || "[]",
      );
      const filteredPlayers = storedPlayers.filter(
        (p) => p.id !== id.toString(),
      );
      localStorage.setItem(
        "cricstats_demo_players",
        JSON.stringify(filteredPlayers),
      );

      const storedTeams: any[] = JSON.parse(
        localStorage.getItem("cricstats_demo_teams") || "[]",
      );
      const updatedTeams = storedTeams.map((t) => ({
        ...t,
        playerIds: Array.isArray(t.playerIds)
          ? t.playerIds.filter((pid: string) => pid !== id.toString())
          : [],
      }));
      localStorage.setItem(
        "cricstats_demo_teams",
        JSON.stringify(updatedTeams),
      );
    } catch (_e) {
      // ignore
    }
  }, []);

  // Initialize access control once when the actor first becomes available.
  useEffect(() => {
    if (actorFetching) return;
    if (!actor) {
      setAccessReady(true);
      return;
    }
    let isMounted = true;
    const init = async () => {
      try {
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error("Timeout initializing backend")),
            2000,
          ),
        );
        await Promise.race([actor._initializeAccessControl(), timeoutPromise]);
      } catch (_err) {
        // Backend offline or access control initialized already
      } finally {
        if (isMounted) setAccessReady(true);
      }
    };
    init();
    return () => {
      isMounted = false;
    };
  }, [actor, actorFetching]);

  useEffect(() => {
    if (isLoggedIn) {
      loadDataOrLocal();
    }
  }, [isLoggedIn, loadDataOrLocal]);

  function handleBallAdded(matchId: string, ball: BallRecord) {
    setAllBalls((prev) => {
      const next = new Map(prev);
      const existing = next.get(matchId) ?? [];
      next.set(matchId, [...existing, ball]);
      return next;
    });
  }

  if (!isLoggedIn) {
    return (
      <>
        <LoginPage onLogin={() => setIsLoggedIn(true)} />
        <Toaster richColors />
      </>
    );
  }

  return (
    <div className="flex min-h-screen" style={{ background: "#F5F7FA" }}>
      <Toaster richColors />
      <Sidebar
        activePage={page}
        onNavigate={(p) => {
          setPage(p);
          setSearchQuery("");
        }}
      />

      {/* Main area */}
      <div className="flex-1 ml-60 flex flex-col min-h-screen">
        <TopBar
          title={PAGE_TITLES[page]}
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          onLogout={() => setIsLoggedIn(false)}
          actor={actor as any}
          accessReady={accessReady}
        />

        <main className="flex-1 p-6">
          {loading ? (
            <div
              className="flex items-center justify-center h-64"
              data-ocid="app.loading_state"
            >
              <Loader2
                size={32}
                className="animate-spin"
                style={{ color: "#1E4E8C" }}
              />
            </div>
          ) : (
            <>
              {page === "dashboard" && (
                <DashboardPage
                  teams={teams}
                  players={players}
                  matches={matches}
                  allBalls={allBalls}
                />
              )}
              {page === "teams" && (
                <TeamsPage
                  teams={teams}
                  players={players}
                  onRefresh={loadData}
                  actor={actor as any}
                  accessReady={accessReady}
                  onSeedDemo={seedDemoTeams}
                  onCreateTeamLocal={createTeamLocal}
                />
              )}
              {page === "players" && (
                <PlayersPage
                  players={players}
                  teams={teams}
                  onRefresh={loadData}
                  searchQuery={searchQuery}
                  actor={actor as any}
                  accessReady={accessReady}
                  onCreatePlayerLocal={createPlayerLocal}
                  onUpdatePlayerLocal={updatePlayerLocal}
                  onDeletePlayerLocal={deletePlayerLocal}
                />
              )}
              {page === "matches" && (
                <MatchHubPage
                  matches={matches}
                  teams={teams}
                  allBalls={allBalls}
                  onRefresh={loadData}
                  actor={actor as any}
                  accessReady={accessReady}
                  onCreateMatchLocal={createMatchLocal}
                />
              )}
              {page === "live" && (
                <LiveScoringPage
                  matches={matches}
                  teams={teams}
                  players={players}
                  allBalls={allBalls}
                  onBallAdded={handleBallAdded}
                  actor={actor as any}
                  accessReady={accessReady}
                />
              )}
              {page === "stats" && (
                <PlayerStatsPage
                  players={players}
                  teams={teams}
                  allBalls={allBalls}
                />
              )}
              {page === "hawkeye" && <HawkEyeLbwPage />}
              {page === "analytics360" && (
                <Analytics360Page players={players} teams={teams} />
              )}
            </>
          )}
        </main>

        {/* Footer */}
        <footer
          className="px-6 py-4 text-center text-xs"
          style={{ background: "#0B1B3A", color: "rgba(255,255,255,0.4)" }}
        >
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="underline hover:text-white/70 transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            caffeine.ai
          </a>
        </footer>
      </div>
    </div>
  );
}
