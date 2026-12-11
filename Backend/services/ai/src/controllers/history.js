import mongoose from "mongoose";

const scope = { owner: { type: String, required: true }, projectId: { type: String, required: true } };
const turnSchema = new mongoose.Schema({
  ...scope, prompt: String, reply: { type: String, default: "" },
  status: { type: String, default: "running" },
}, { timestamps: true });
turnSchema.index({ owner: 1, projectId: 1, _id: -1 });

export const Turn = mongoose.model("AiChatTurn", turnSchema);
export const Change = mongoose.model("AiChatChange", new mongoose.Schema({
  turn: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  fileId: String, name: String, previousName: String, operation: String,
  before: String, after: String,
}));

function scopeFor(req) {
  return { owner: req.headers["x-user-id"], projectId: req.params.projectId };
}

export async function listHistory(req, res) {
  if (!req.headers["x-user-id"]) return res.sendStatus(401);
  const filter = scopeFor(req);
  if (req.query.before) {
    if (!mongoose.isObjectIdOrHexString(req.query.before)) return res.sendStatus(400);
    filter._id = { $lt: req.query.before };
  }
  const turns = await Turn.find(filter).sort({ _id: -1 }).limit(31).lean();
  res.json({ turns: turns.slice(0, 30), more: turns.length > 30 });
}

export async function readCheckpoint(req, res) {
  if (!req.headers["x-user-id"]) return res.sendStatus(401);
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.sendStatus(404);
  const turn = await Turn.findOne({ ...scopeFor(req), _id: req.params.id }).lean();
  if (!turn) return res.sendStatus(404);
  const changes = await Change.find({ turn: turn._id }).sort({ _id: 1 }).lean();
  res.json({ turn, changes });
}
