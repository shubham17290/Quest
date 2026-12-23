const axios = require("axios");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_TOKEN);
const GEMINI_MODELS_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1/models";
const GEMINI_MODEL_CACHE_TTL_MS = 10 * 60 * 1000;
const FALLBACK_GEMINI_MODELS = ["gemini-2.5-flash"];

let geminiModelCache = { models: [], fetchedAt: 0 };
let geminiModelFetchPromise = null;
let geminiModelRotationIndex = 0;

let spotifyAccessToken = null;
let spotifyTokenExpiry = null;

const normalizeGeminiModelName = (name = "") => name.replace(/^models\//, "");

const isSupportedGeminiModel = (model = {}) => {
  const name = (model.name || "").toLowerCase();
  if (!name.includes("gemini")) {
    return false;
  }
  if (name.includes("embedding") || name.includes("-pro")) {
    return false;
  }

  const supportedMethods = model.supportedGenerationMethods || [];
  return supportedMethods.includes("generateContent");
};

const fetchGeminiModels = async () => {
  const apiKey = process.env.GEMINI_API_TOKEN;
  if (!apiKey) {
    throw new Error("GEMINI_API_TOKEN is not configured");
  }

  const response = await axios.get(GEMINI_MODELS_ENDPOINT, {
    params: { key: apiKey },
  });

  const models = (response.data?.models || [])
    .filter(isSupportedGeminiModel)
    .map((model) => normalizeGeminiModelName(model.name));

  const uniqueModels = [...new Set(models)];

  if (!uniqueModels.length) {
    throw new Error("No supported Gemini models available");
  }

  return uniqueModels;
};

const getGeminiModels = async () => {
  const now = Date.now();
  const cacheAge = now - geminiModelCache.fetchedAt;
  if (geminiModelCache.models.length && cacheAge < GEMINI_MODEL_CACHE_TTL_MS) {
    return geminiModelCache.models;
  }

  if (geminiModelFetchPromise) {
    return geminiModelFetchPromise;
  }

  geminiModelFetchPromise = fetchGeminiModels()
    .then((models) => {
      geminiModelCache = { models, fetchedAt: Date.now() };
      return models;
    })
    .catch((error) => {
      console.error("Error fetching Gemini models:", error.message);
      if (geminiModelCache.models.length) {
        return geminiModelCache.models;
      }
      return FALLBACK_GEMINI_MODELS;
    })
    .finally(() => {
      geminiModelFetchPromise = null;
    });

  return geminiModelFetchPromise;
};

const getRotatedModels = (models, startIndex) => {
  const safeStartIndex = startIndex % models.length;
  return models.slice(safeStartIndex).concat(models.slice(0, safeStartIndex));
};

const getSpotifyAccessToken = async () => {
  if (spotifyAccessToken && spotifyTokenExpiry > Date.now()) {
    return spotifyAccessToken;
  }

  try {
    const response = await axios.post(
      "https://accounts.spotify.com/api/token",
      new URLSearchParams({ grant_type: "client_credentials" }).toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${Buffer.from(
            `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`,
          ).toString("base64")}`,
        },
      },
    );

    spotifyAccessToken = response.data.access_token;
    spotifyTokenExpiry = Date.now() + response.data.expires_in * 1000;

    return spotifyAccessToken;
  } catch (error) {
    console.error(
      "Error retrieving Spotify access token:",
      error.message,
      error.response?.data || "",
    );
    throw new Error("Failed to retrieve Spotify access token");
  }
};

// Music recommendation service
const getMusicRecommendation = async (searchTerm = "study") => {
  try {
    const accessToken = await getSpotifyAccessToken();

    // Use the search endpoint to search for tracks based on the search term
    const response = await axios.get("https://api.spotify.com/v1/search", {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: {
        q: searchTerm,
        type: "track",
        limit: 10,
      },
    });

    // Process the results to match the format used earlier
    return response.data.tracks.items.map((track) => ({
      name: track.name,
      artist: track.artists[0]?.name,
      preview_url: track.preview_url,
      spotify_url: track.external_urls.spotify,
      image_url: track.album.images[0]?.url,
    }));
  } catch (error) {
    console.error(
      "Error fetching music search results:",
      error.message,
      error.response?.data || "",
    );
    throw new Error("Failed to retrieve music recommendations");
  }
};

// AI chat service
const MAX_HISTORY_MESSAGES = 40;
const MAX_SESSIONS = 1000;
const sessionHistory = new Map();

function trimHistory(history) {
  if (history.length > MAX_HISTORY_MESSAGES) {
    history.splice(0, history.length - MAX_HISTORY_MESSAGES);
  }
  return history;
}

const chatWithAI = async (sessionId, message, originalText = "") => {
  const models = await getGeminiModels();
  if (!models.length) {
    throw new Error("No Gemini models available");
  }

  if (!sessionHistory.has(sessionId)) {
    if (sessionHistory.size >= MAX_SESSIONS) {
      sessionHistory.delete(sessionHistory.keys().next().value);
    }
    sessionHistory.set(sessionId, []);
  }

  let history = sessionHistory.get(sessionId);

  if (history.length === 0 && originalText) {
    history.push({ role: "user", parts: [{ text: originalText }] });
  }
  history.push({ role: "user", parts: [{ text: message }] });

  const orderedModels = getRotatedModels(models, geminiModelRotationIndex);
  let lastError = null;

  for (let index = 0; index < orderedModels.length; index += 1) {
    const modelName = orderedModels[index];
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: `${process.env.AI_INSTRUCTIONS}. Respond to the user conversationally.`,
      });
      const chatSession = model.startChat({ history });
      const result = await chatSession.sendMessage(message);

      if (!result.response || typeof result.response.text !== "function") {
        throw new Error("Failed to get a response from AI.");
      }

      const responseText = result.response.text();
      history.push({ role: "model", parts: [{ text: responseText }] });
      sessionHistory.set(sessionId, trimHistory(history));

      const usedIndex = (geminiModelRotationIndex + index) % models.length;
      geminiModelRotationIndex = (usedIndex + 1) % models.length;

      return responseText;
    } catch (error) {
      lastError = error;
      console.error(`Error in AI chat with model ${modelName}:`, error);
    }
  }

  throw lastError || new Error("All Gemini models failed.");
};

const clearSessionHistory = (sessionId) => {
  try {
    sessionHistory.delete(sessionId);
  } catch (error) {
    console.error("Error clearing session history:", error.message);
  }
};

module.exports = {
  getMusicRecommendation,
  chatWithAI,
  clearSessionHistory,
  _test: { trimHistory, MAX_HISTORY_MESSAGES, MAX_SESSIONS, sessionHistory },
};
