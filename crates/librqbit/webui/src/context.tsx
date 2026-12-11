import { createContext } from "react";
import { LimitsConfig, RqbitAPI, SessionStats } from "./api-types";

export const APIContext = createContext<RqbitAPI>({
  listTorrents: () => {
    throw new Error("Function not implemented.");
  },
  getTorrentDetails: () => {
    throw new Error("Function not implemented.");
  },
  getTorrentStats: () => {
    throw new Error("Function not implemented.");
  },
  getPeerStats: () => {
    throw new Error("Function not implemented.");
  },
  uploadTorrent: () => {
    throw new Error("Function not implemented.");
  },
  updateOnlyFiles: () => {
    throw new Error("Function not implemented.");
  },
  pause: () => {
    throw new Error("Function not implemented.");
  },
  start: () => {
    throw new Error("Function not implemented.");
  },
  forget: () => {
    throw new Error("Function not implemented.");
  },
  delete: () => {
    throw new Error("Function not implemented.");
  },
  getTorrentStreamUrl: () => {
    throw new Error("Function not implemented.");
  },
  getStreamLogsUrl: function (): string | null {
    throw new Error("Function not implemented.");
  },
  getPlaylistUrl: function (index: number): string | null {
    throw new Error("Function not implemented.");
  },
  stats: function (): Promise<SessionStats> {
    throw new Error("Function not implemented.");
  },
  getTorrentHaves: function (index: number): Promise<Uint8Array> {
    throw new Error("Function not implemented.");
  },
  getLimits: function (): Promise<LimitsConfig> {
    throw new Error("Function not implemented.");
  },
  setLimits: function (limits: LimitsConfig): Promise<void> {
    throw new Error("Function not implemented.");
  },
  getCategories: function () {
    throw new Error("Function not implemented.");
  },
  upsertCategory: function () {
    throw new Error("Function not implemented.");
  },
  deleteCategory: function () {
    throw new Error("Function not implemented.");
  },
  moveTorrent: function () {
    throw new Error("Function not implemented.");
  },
  reannounce: function () {
    throw new Error("Function not implemented.");
  },
  recheck: function () {
    throw new Error("Function not implemented.");
  },
  getTorrentRenames: function () {
    throw new Error("Function not implemented.");
  },
  renameTorrentFile: function () {
    throw new Error("Function not implemented.");
  },
  browseFs: function () {
    throw new Error("Function not implemented.");
  },
  getTmdbConfig: function () {
    throw new Error("Function not implemented.");
  },
  setTmdbConfig: function () {
    throw new Error("Function not implemented.");
  },
  getTorrentTmdb: function () {
    throw new Error("Function not implemented.");
  },
});
