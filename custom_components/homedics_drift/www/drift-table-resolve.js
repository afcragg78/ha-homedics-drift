// Match Drift entities from the frontend registry.
// hass.entities entries have translation_key, platform, and device_id.
// They do not include unique_id.
// When the registry is empty, fall back to hass.states using the card's
// entity hint or a unique Drift player stem. No table address is hardcoded.

const ROLE_BY_KEY = {
  player: "player",
  lamp: "light",
  power: "power",
  speed: "speed",
  gallery: "gallery",
  preview: "preview",
  gallery_preview: "galleryPreview",
  photo_preview: "photoPreview",
  clean_sand: "clean",
  draw_with_ai: "drawAi",
  draw_weather: "drawWeather",
  auto_weather: "autoWeather",
  favorite: "favorite",
  ai_prompt: "prompt",
  ai_job: "ai",
  slots: "slots",
  now_playing: "now",
  favorites: "favorites",
  playlist: "playlist",
  inbox: "inbox",
  upload_folder_pattern: "upload",
  stop_after: "stopAfter",
  clean_before: "cleanBefore",
  send_gallery: "send",
  random_gallery: "random",
  gallery_tile: "tile",
  reconnect: "reconnect",
  connected: "connected",
};

const ROLE_BY_SUFFIX = [
  ["_upload_folder_pattern", "upload"],
  ["_folder_pattern", "inbox"],
  ["_playlist", "playlist"],
  ["_stop_after_this_design", "stopAfter"],
  ["_clean_before_pattern", "cleanBefore"],
  ["_now_playing_preview", "preview"],
  ["_gallery_preview", "galleryPreview"],
  ["_photo_preview", "photoPreview"],
  ["_send_gallery_design", "send"],
  ["_gallery_design", "gallery"],
  ["_pattern_slots", "slots"],
  ["_now_playing", "now"],
  ["_ai_prompt", "prompt"],
  ["_ai_drawing", "ai"],
  ["_clean_sand", "clean"],
  ["_draw_with_ai", "drawAi"],
  ["_draw_weather", "drawWeather"],
  ["_auto_weather", "autoWeather"],
  ["_random_design", "random"],
  ["_reconnect", "reconnect"],
  ["_connected", "connected"],
  ["_favorites", "favorites"],
  ["_stop_after", "stopAfter"],
  ["_clean_before", "cleanBefore"],
  ["_player", "player"],
  ["_power", "power"],
  ["_light", "light"],
  ["_lamp", "light"],
  ["_speed", "speed"],
  ["_favorite", "favorite"],
  ["_preview", "preview"],
];

const PREVIEW_KEYS = new Set(["preview", "gallery_preview", "photo_preview"]);

function roleFor(entityId, entry) {
  const key = entry && entry.translation_key;
  const id = String(entityId || "");
  if (key === "pattern" && id.startsWith("select.")) return "stored";
  if (key && ROLE_BY_KEY[key]) return ROLE_BY_KEY[key];
  const lower = id.toLowerCase();
  if (
    lower.startsWith("select.") &&
    lower.endsWith("_pattern") &&
    !lower.endsWith("_pattern_id") &&
    !lower.endsWith("_folder_pattern")
  ) {
    return "stored";
  }
  for (const [suffix, role] of ROLE_BY_SUFFIX) {
    if (lower.endsWith(suffix)) return role;
  }
  return null;
}

function isGalleryTile(entityId, entry, role) {
  if (!String(entityId).startsWith("image.")) return false;
  const key = entry && entry.translation_key;
  if (key === "gallery_tile") return true;
  if (PREVIEW_KEYS.has(key) || role === "preview" || role === "galleryPreview" || role === "photoPreview") {
    return false;
  }
  if (role) return false;
  return true;
}

function driftDeviceIds(registry) {
  const ids = [];
  Object.keys(registry).forEach((id) => {
    const entry = registry[id] || {};
    if (entry.platform === "homedics_drift" && entry.device_id && !ids.includes(entry.device_id)) {
      ids.push(entry.device_id);
    }
  });
  return ids;
}

function objectId(entityId) {
  const id = String(entityId || "");
  const dot = id.indexOf(".");
  return (dot >= 0 ? id.slice(dot + 1) : id).toLowerCase();
}

function stemOf(entityId) {
  const object = objectId(entityId);
  if (!object) return null;
  for (const [suffix] of ROLE_BY_SUFFIX) {
    if (object.endsWith(suffix)) return object.slice(0, -suffix.length);
  }
  if (object.endsWith("_pattern") && !object.endsWith("_pattern_id") && !object.endsWith("_folder_pattern")) {
    return object.slice(0, -"_pattern".length);
  }
  return object;
}

function belongsToStem(entityId, stem) {
  if (!stem) return false;
  const object = objectId(entityId);
  return object === stem || object.startsWith(stem + "_");
}

function collectFromIds(ids, registry, deviceId, found, tiles) {
  ids.forEach((id) => {
    const entry = registry[id] || {};
    if (entry.platform && entry.platform !== "homedics_drift") return;
    if (deviceId && entry.device_id !== deviceId) return;
    const role = roleFor(id, entry);
    if (role && role !== "tile" && !found[role]) found[role] = id;
    if (isGalleryTile(id, entry, role) && !tiles.includes(id)) tiles.push(id);
  });
}

function driftStemsFromStates(states) {
  const stems = [];
  Object.keys(states || {}).forEach((id) => {
    const lower = id.toLowerCase();
    if (!lower.startsWith("media_player.") || !lower.endsWith("_player")) return;
    const stem = stemOf(id);
    if (!stem || stems.includes(stem)) return;
    const power = `switch.${stem}_power`;
    const light = `light.${stem}_light`;
    const now = `sensor.${stem}_now_playing`;
    if (states[power] || states[light] || states[now]) stems.push(stem);
  });
  return stems;
}

function fillFromStates(states, stem, found, tiles) {
  if (!stem) return;
  Object.keys(states || {}).forEach((id) => {
    const lower = id.toLowerCase();
    if (lower.startsWith("automation.") || lower.startsWith("script.")) return;
    if (!belongsToStem(id, stem)) return;
    const role = roleFor(id, {});
    if (role && role !== "tile" && !found[role]) found[role] = id;
    if (isGalleryTile(id, {}, role) && !tiles.includes(id)) tiles.push(id);
  });
}

export function resolveDriftEntities(entities, config, states) {
  const registry = entities || {};
  const live = states || {};
  const devices = driftDeviceIds(registry);
  let deviceId = (config && (config.device || config.device_id)) || null;
  let notice = null;
  if (!deviceId && config && config.entity && registry[config.entity]) {
    deviceId = registry[config.entity].device_id || null;
  }
  if (!deviceId && devices.length === 1) deviceId = devices[0];
  const found = {};
  const tiles = [];
  collectFromIds(Object.keys(registry), registry, deviceId, found, tiles);

  let stem = null;
  if (found.player) stem = stemOf(found.player);
  else if (config && config.entity) stem = stemOf(config.entity);

  if (!found.player) {
    if (!stem) {
      const stems = driftStemsFromStates(live);
      if (stems.length === 1) stem = stems[0];
      else if (stems.length > 1 && !deviceId) {
        notice = "This home has more than one Drift table. Edit the card and choose the device.";
      }
    }
    fillFromStates(live, stem, found, tiles);
  } else if (stem) {
    fillFromStates(live, stem, found, tiles);
  }

  if (!deviceId && devices.length === 0 && !found.player) {
    notice = notice || "Add your Drift table under Settings, then open this card again. With one table, you only pick the device.";
  } else if (!deviceId && (devices.length > 1 || (notice && /more than one Drift table/.test(notice)))) {
    notice = "This home has more than one Drift table. Edit the card and choose the device.";
  } else if (!found.player) {
    notice = "This card could not find the Drift player. Set the card to that media player, or to the Drift device.";
  } else if (found.player) {
    notice = null;
  }
  return { deviceId, found, tiles, notice };
}
