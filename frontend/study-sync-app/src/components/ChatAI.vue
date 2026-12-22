<template>
  <div>
    <h2>AI Chat</h2>
    <input v-model="message" placeholder="Type your question" aria-label="Type your question" />
    <button @click="sendMessage">Send</button>
    <div v-if="response">
      <p><strong>Response:</strong> {{ response }}</p>
    </div>
  </div>
</template>

<script>
import api from "../api";

export default {
  data() {
    return {
      message: "",
      response: null,
      sessionId:
        window.crypto && window.crypto.randomUUID
          ? window.crypto.randomUUID()
          : `session-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    };
  },
  methods: {
    async sendMessage() {
      const message = this.message.trim();
      if (!message) return;
      try {
        const res = await api.post("/ai-chat", {
          sessionId: this.sessionId,
          message,
        });
        this.response = res.data.response;
      } catch (error) {
        console.error("Error sending message:", error);
        this.response = "Sorry, the AI service could not be reached.";
      }
    },
  },
};
</script>
