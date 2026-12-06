const page = location.pathname.endsWith("display.html") ? "display" : location.pathname.endsWith("doctor.html") ? "doctor" : "home";
if (page !== "home") startPage(page);

function startPage(role) {
  const $ = (id) => document.getElementById(id);
  const state = { socket: null, identity: null, channelId: null, channels: new Set() };
  const status = (label, online = false) => {
    $("status").innerHTML = `<i></i> ${label}`;
    $("status").classList.toggle("online", online);
  };
  const event = (name, detail = "") => {
    const row = document.createElement("div");
    row.className = "event";
    const time = document.createElement("time");
    time.textContent = new Date().toLocaleTimeString();
    const title = document.createElement("b");
    title.textContent = name;
    const note = document.createElement("span");
    note.textContent = detail;
    row.append(time, title, note);
    $("events").prepend(row);
  };
  const send = (message) => {
    if (!state.socket?.connected) return false;
    state.socket.emit("message", message);
    event("Sent · " + message.type);
    return true;
  };
  const connect = () => {
    if (state.socket?.connected) return;
    status("Connecting…");
    state.socket = window.io({ autoConnect: false });
    state.socket.on("connect", () => {
      status("Connected", true);
      event("Socket connected", state.socket.id);
      send({ type: `${role}.init` });
    });
    state.socket.on("connect_error", (error) => {
      status("Connection failed");
      event("Connection error", error.message);
    });
    state.socket.on("disconnect", (reason) => {
      state.identity = null;
      status("Disconnected");
      event("Socket disconnected", reason);
    });
    state.socket.on("message", (message) => receive(message));
    state.socket.connect();
  };
  const receive = (message) => {
    event("Received · " + (message.type || "message"));
    if (message.type === "system.error") {
      event("Server rejected request", message.code);
      if (role === "doctor") $("channel-state").textContent = message.message;
      return;
    }
    if (message.type === `${role}.ready`) {
      state.identity = message;
      if (role === "display") {
        $("oid").textContent = message.oid;
        $("copy").disabled = false;
        event("Display initialized", `HUID ${message.huid}`);
      } else {
        $("identity").textContent = `HUID ${message.huid} · ${message.oid}`;
        $("join").disabled = false;
        event("Doctor initialized", `HUID ${message.huid}`);
      }
      return;
    }
    if (role === "display" && message.type === "display.channel.ready") {
      state.channels.add(message.channelId);
      renderChannels();
      event("Doctor joined channel", `Channel ${message.channelId}`);
      return;
    }
    if (role === "display" && message.type === "channel.message") {
      showMessage(message);
      return;
    }
    if (role === "doctor" && message.type === "doctor.channel.ready") {
      state.channelId = message.channelId;
      $("joined").hidden = false;
      $("joined").textContent = `Joined channel ${message.channelId}. You can now send a message.`;
      $("channel-state").textContent = "Channel joined.";
      $("send").disabled = false;
      event("Channel joined", `Channel ${message.channelId}`);
      return;
    }
    if (role === "doctor" && message.type === "channel.message.result") {
      $("send-state").textContent = `Server delivered message to channel ${message.channelId}.`;
    }
  };
  const renderChannels = () => {
    $("channel-count").textContent = `${state.channels.size} channel${state.channels.size === 1 ? "" : "s"}`;
    $("channels").className = state.channels.size ? "" : "empty";
    $("channels").innerHTML = state.channels.size
      ? [...state.channels].map((id) => `<span class="channel-chip">Channel ${id} · Active</span>`).join("")
      : "No channel has been created yet.";
  };
  const showMessage = (message) => {
    const card = document.createElement("article");
    card.className = "message-card";
    const meta = document.createElement("small");
    meta.textContent = `CHANNEL ${message.channelId} · FROM ${message.from?.role || "client"} · ${new Date(message.sentAt).toLocaleTimeString()}`;
    const body = document.createElement("pre");
    body.textContent = JSON.stringify(message.data, null, 2);
    card.append(meta, body);
    $("messages").classList.remove("empty");
    $("messages").prepend(card);
    event("Message delivered", `Channel ${message.channelId}`);
  };

  $("connect").addEventListener("click", connect);

  if (role === "display") {
    $("copy").addEventListener("click", async () => {
      const setup = JSON.stringify({ type: "doctor.channel.join", oid: state.identity?.oid || "" }, null, 2);
      try {
        await navigator.clipboard.writeText(setup);
        $("copy").textContent = "Copied";
        event("Doctor setup copied");
      } catch {
        $("copy").textContent = "Select setup manually";
        event("Clipboard unavailable", "Copy the OID shown above");
      }
    });
    $("clear").addEventListener("click", () => {
      $("messages").replaceChildren();
      $("messages").classList.add("empty");
      $("messages").textContent = "Waiting for the first message…";
    });
  }

  if (role === "doctor") {
    $("join").addEventListener("click", () => {
      try {
        const request = JSON.parse($("display-setup").value);
        if (request.type !== "doctor.channel.join" || !request.oid) throw new Error("Paste the Doctor setup JSON copied from an initialized Display.");
        if (!send(request)) throw new Error("Connect and initialize Doctor first.");
        $("channel-state").textContent = "Joining channel…";
      } catch (error) {
        $("channel-state").textContent = error.message;
      }
    });
    $("send").addEventListener("click", () => {
      try {
        const data = JSON.parse($("payload").value);
        if (!state.channelId) throw new Error("Join a channel first.");
        send({ type: "channel.message", channelId: state.channelId, data });
        $("send-state").textContent = "Message sent. Waiting for server confirmation…";
      } catch (error) {
        $("send-state").textContent = error.message;
      }
    });
  }
}
