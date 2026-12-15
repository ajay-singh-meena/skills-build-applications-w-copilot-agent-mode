import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isObject(input)) throw httpError(400, 'Valid activity data is required');
  const { userId, teamId, type, minutes } = input;
  if (typeof userId !== 'string' || typeof teamId !== 'string') {
    throw httpError(400, 'userId and teamId are required');
  }
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw httpError(400, 'Invalid user or team ID');
  }
  if (typeof type !== 'string' || !type.trim()) throw httpError(400, 'Activity type is required');
  if (typeof minutes !== 'number' || !Number.isInteger(minutes) || minutes < 1) {
    throw httpError(400, 'Minutes must be a positive integer');
  }
  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user) throw httpError(404, 'User not found');
  if (!team) throw httpError(404, 'Team not found');

  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isObject(input)) throw httpError(400, 'Valid team data is required');
  const { name, mascot, members } = input;
  if (typeof name !== 'string' || !name.trim()) throw httpError(400, 'Team name is required');

  let memberIds: mongoose.Types.ObjectId[] = [];
  if (members !== undefined) {
    if (!Array.isArray(members)) throw httpError(400, 'Team members must be an array');
    if (!members.every((member) => typeof member === 'string' && mongoose.isValidObjectId(member))) {
      throw httpError(400, 'Team members contain invalid IDs');
    }
    memberIds = members.map((member) => new mongoose.Types.ObjectId(member));
  }
  return Team.create({
    name: name.trim(),
    mascot: typeof mascot === 'string' && mascot.trim() ? mascot.trim() : 'Octo',
    members: memberIds,
  });
}

export async function getLeaderboard() {
  const teams = await Team.find().lean();
  const activities = await Activity.find().lean();
  const totals = new Map<string, number>();
  for (const activity of activities) {
    if (!activity.team) continue;
    const teamId = activity.team.toString();
    totals.set(teamId, (totals.get(teamId) ?? 0) + (activity.points ?? 0));
  }
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totals.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const escaped = userEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const user = await User.findOne({ email: { $regex: `^${escaped}$`, $options: 'i' } }).lean();
  if (!user) throw httpError(404, 'User not found');

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityType = recentActivity?.type?.toLowerCase();
  const focusByType: Record<string, string[]> = {
    run: ['endurance'],
    walk: ['mobility', 'endurance'],
    cycle: ['endurance'],
    strength: ['strength'],
  };
  const candidateFocuses = activityType && focusByType[activityType]
    ? focusByType[activityType]
    : [user.fitnessGoal];
  const goalFocus = String(user.fitnessGoal).toLowerCase();
  if (!candidateFocuses.includes(goalFocus)) candidateFocuses.push(goalFocus);

  const workouts = await Workout.find().lean();
  const matching = workouts
    .filter((workout) => candidateFocuses.includes(workout.focus.toLowerCase()))
    .sort((left, right) => candidateFocuses.indexOf(left.focus.toLowerCase()) - candidateFocuses.indexOf(right.focus.toLowerCase()));
  const suggestions = (matching.length > 0 ? matching : workouts).map((workout) => {
    const reason = activityType
      ? `Matches your recent ${activityType} activity and ${workout.focus} focus.`
      : `Matches your ${workout.focus} fitness goal.`;
    return { ...workout, reason };
  });
  return suggestions;
}

export { User };
