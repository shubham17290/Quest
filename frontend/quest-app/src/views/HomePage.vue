<template>
  <div class="home">
    <!-- Hero Section -->
    <header class="hero-section">
      <p class="hero-eyebrow">Dashboard</p>
      <h1 class="hero-title">Welcome back, {{ username }}! 👋</h1>
      <p class="hero-description">
        Pick up where you left off — jump into your materials, run a focus
        session, or check what needs attention today.
      </p>
      <p class="hero-subtitle">{{ currentDateTime }}</p>
    </header>

    <!-- Quick Access Cards -->
    <section class="quick-access-section" aria-labelledby="quick-access-title">
      <div class="section-heading">
        <h2 id="quick-access-title" class="section-header">Quick Access</h2>
        <p class="section-description">
          Your core study areas, one tap away.
        </p>
      </div>
      <div class="quick-access-grid">
        <button type="button" class="access-card" @click="navigateTo('/materials')">
          <div class="access-icon">
            <v-icon size="30">mdi-book-open-variant</v-icon>
          </div>
          <h3>Study Materials</h3>
          <p>Manage your files & notes</p>
          <span class="access-arrow" aria-hidden="true"><v-icon size="18">mdi-arrow-right</v-icon></span>
        </button>
        <button type="button" class="access-card" @click="navigateTo('/quizzes')">
          <div class="access-icon">
            <v-icon size="30">mdi-file-question</v-icon>
          </div>
          <h3>Quizzes</h3>
          <p>Test your knowledge</p>
          <span class="access-arrow" aria-hidden="true"><v-icon size="18">mdi-arrow-right</v-icon></span>
        </button>
        <button type="button" class="access-card" @click="navigateTo('/progress')">
          <div class="access-icon">
            <v-icon size="30">mdi-chart-line</v-icon>
          </div>
          <h3>Progress</h3>
          <p>Track your sessions</p>
          <span class="access-arrow" aria-hidden="true"><v-icon size="18">mdi-arrow-right</v-icon></span>
        </button>
        <button type="button" class="access-card" @click="navigateTo('/goals')">
          <div class="access-icon">
            <v-icon size="30">mdi-target</v-icon>
          </div>
          <h3>Goals</h3>
          <p>Set & achieve goals</p>
          <span class="access-arrow" aria-hidden="true"><v-icon size="18">mdi-arrow-right</v-icon></span>
        </button>
        <button type="button" class="access-card" @click="navigateTo('/planner')">
          <div class="access-icon">
            <v-icon size="30">mdi-calendar</v-icon>
          </div>
          <h3>Planner</h3>
          <p>Schedule your studies</p>
          <span class="access-arrow" aria-hidden="true"><v-icon size="18">mdi-arrow-right</v-icon></span>
        </button>
        <button type="button" class="access-card" @click="navigateTo('/resources')">
          <div class="access-icon">
            <v-icon size="30">mdi-link-variant</v-icon>
          </div>
          <h3>Resources</h3>
          <p>Learning materials</p>
          <span class="access-arrow" aria-hidden="true"><v-icon size="18">mdi-arrow-right</v-icon></span>
        </button>
      </div>
    </section>

    <section class="tools-section" aria-labelledby="study-tools-title">
      <div class="section-heading">
        <h2 id="study-tools-title" class="section-header">Study Tools</h2>
        <p class="section-description">
          Focus timers, practice aids, and everyday helpers — all in one place.
        </p>
      </div>

      <div class="tools-grid">
      <!-- Music Recommendation Tool -->
      <div class="tool-card music-card">
        <div class="tool-header">
          <v-icon color="primary">mdi-music</v-icon>
          <h3>Music Recommendations</h3>
        </div>
        <p class="tool-description">Find tracks that match your study mood.</p>
        <div class="music-composer">
          <input
            v-model="mood"
            type="text"
            placeholder="Enter mood or search a song..."
            aria-label="Enter mood or search a song"
            class="music-input"
            @keyup.enter="getMusicRecommendations"
          />
          <button
            @click="getMusicRecommendations"
            class="action-button music-search"
            :disabled="isLoadingMusic"
          >
            <v-icon size="18">mdi-magnify</v-icon>
            {{ isLoadingMusic ? "Searching…" : "Get Recommendations" }}
          </button>
        </div>

        <!-- Display loading spinner while fetching recommendations -->
        <div v-if="isLoadingMusic" class="music-loading" aria-live="polite">
          <span class="loading-spinner" aria-hidden="true"></span>
          <p>Fetching recommendations…</p>
        </div>

        <p v-else-if="musicError" class="tool-error" role="alert">
          {{ musicError }}
        </p>

        <div
          v-else-if="musicRecommendations.length === 0"
          class="music-empty"
        >
          <span class="music-empty-icon">
            <v-icon size="28">mdi-music-note-outline</v-icon>
          </span>
          <p class="music-empty-title">No tracks yet</p>
          <p class="music-empty-text">
            Enter a mood or song above to get recommendations.
          </p>
        </div>

        <!-- Display recommendations once loaded -->
        <template v-else>
          <p class="music-count">
            {{ musicRecommendations.length }}
            {{ musicRecommendations.length === 1 ? "track" : "tracks" }} for
            your mood
          </p>
          <div class="music-list">
            <article
              class="music-track"
              v-for="(track, index) in musicRecommendations"
              :key="index"
            >
              <img
                v-if="safeHttpUrl(track.image_url)"
                :src="safeHttpUrl(track.image_url)"
                :alt="`Cover art for ${track.name}`"
                class="music-image"
                loading="lazy"
              />
              <div class="track-info">
                <h4 class="track-name">{{ track.name }}</h4>
                <p class="track-artist">{{ track.artist }}</p>
                <a
                  v-if="safeHttpUrl(track.spotify_url)"
                  :href="safeHttpUrl(track.spotify_url)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="spotify-button"
                  :aria-label="`Listen to ${track.name} on Spotify (opens in a new tab)`"
                >
                  <v-icon size="16">mdi-play-circle</v-icon>
                  Listen on Spotify
                </a>
              </div>
            </article>
          </div>
        </template>
      </div>

      <!-- Pomodoro Timer -->
      <div class="tool-card pomodoro-card">
        <div class="tool-header">
          <v-icon color="primary">mdi-timer</v-icon>
          <h3>Pomodoro Timer</h3>
        </div>
        <p class="tool-description">Focus in 25-minute sprints with breaks.</p>
        <div class="pomodoro" :class="{ 'pomodoro--running': isTimerRunning }">
          <p class="pomodoro-status">
            <span class="pomodoro-status-dot" aria-hidden="true" />
            {{
              isTimerRunning
                ? "Focusing"
                : pomodoroComplete
                  ? "Complete"
                  : timeLeft === "25:00"
                    ? "Ready to focus"
                    : "Paused"
            }}
            <span class="pomodoro-session">25 min session</span>
          </p>
          <div
            class="timer-circle"
            role="timer"
            :aria-label="`Pomodoro timer, ${timeLeft} remaining, ${pomodoroPercentComplete} percent complete`"
          >
            <!-- SVG Progress Circle -->
            <svg
              width="120"
              height="120"
              viewBox="0 0 120 120"
              class="progress-circle"
              aria-hidden="true"
            >
              <circle cx="60" cy="60" r="54" class="background-circle" />
              <circle
                cx="60"
                cy="60"
                r="54"
                class="progress-bar"
                :style="{ strokeDashoffset: progress }"
              />
            </svg>
            <div class="timer-readout">
              <p class="timer-time">{{ timeLeft }}</p>
              <p class="timer-percent">
                {{ pomodoroPercentComplete }}% complete
              </p>
            </div>
          </div>
          <div class="pomodoro-controls">
            <button class="pomodoro-primary" @click="toggleTimer">
              <v-icon size="18">
                {{ isTimerRunning ? "mdi-pause" : "mdi-play" }}
              </v-icon>
              {{
                isTimerRunning
                  ? "Pause"
                  : pomodoroComplete
                    ? "Start again"
                    : "Start"
              }}
            </button>
            <button class="pomodoro-reset" @click="resetTimer">
              <v-icon size="18">mdi-restart</v-icon>
              Reset
            </button>
          </div>
          <p
            v-if="pomodoroComplete"
            class="pomodoro-complete"
            role="status"
            aria-live="polite"
          >
            Pomodoro session complete. Take a break!
          </p>
        </div>
      </div>

      <!-- To-Do List -->
      <div class="tool-card todo-card">
        <div class="tool-header">
          <v-icon color="primary">mdi-format-list-checks</v-icon>
          <h3>To-Do List</h3>
        </div>
        <p class="tool-description">
          Capture and clear today’s study tasks. Kept in this tab only — not
          saved.
        </p>
        <div class="todo-composer">
          <input
            @keyup.enter="addTask"
            v-model="newTask"
            type="text"
            placeholder="Enter task"
            aria-label="Enter task"
            class="todo-input"
          />
          <button @click="addTask" class="action-button todo-add-button">
            <v-icon size="18">mdi-plus</v-icon>
            Add Task
          </button>
        </div>
        <p v-if="tasks.length > 0" class="todo-count" aria-live="polite">
          {{ tasks.length }} {{ tasks.length === 1 ? "task" : "tasks" }} to
          clear
        </p>
        <div v-if="tasks.length === 0" class="todo-empty">
          <span class="todo-empty-icon">
            <v-icon size="28">mdi-check-all</v-icon>
          </span>
          <p class="todo-empty-title">All clear</p>
          <p class="todo-empty-text">
            No tasks yet. Add your first study task above.
          </p>
        </div>
        <ul v-else class="todo-list">
          <li v-for="(task, index) in tasks" :key="index" class="task-item">
            <span class="task-marker" aria-hidden="true">
              <v-icon size="14">mdi-circle-outline</v-icon>
            </span>
            <span class="task-text">{{ task }}</span>
            <button
              class="task-remove"
              :aria-label="`Remove task: ${task}`"
              @click="removeTask(index)"
            >
              <v-icon size="16">mdi-trash-can-outline</v-icon>
              Remove
            </button>
          </li>
        </ul>
      </div>

      <!-- Flashcards -->
      <div class="tool-card flashcard-card">
        <div class="tool-header">
          <v-icon color="primary">mdi-cards</v-icon>
          <h3>Flashcards</h3>
        </div>
        <p class="tool-description">
          Create cards and tap to reveal answers. Cards are kept in this tab
          only — not saved.
        </p>
        <p v-if="flashcards.length > 0" class="flashcard-count">
          {{ flashcards.length }}
          {{ flashcards.length === 1 ? "card" : "cards" }} in your deck
        </p>
        <div v-if="flashcards.length === 0" class="flashcard-empty">
          <span class="flashcard-empty-icon">
            <v-icon size="28">mdi-cards-outline</v-icon>
          </span>
          <p class="flashcard-empty-title">No flashcards yet</p>
          <p class="flashcard-empty-text">
            Add a question and answer below to start your deck.
          </p>
        </div>
        <div
          v-for="(flashcard, index) in flashcards"
          :key="index"
          class="flashcard"
          role="button"
          tabindex="0"
          :aria-label="`Flashcard ${index + 1} of ${flashcards.length}. Question: ${flashcard.question}.${flashcard.revealed ? ` Answer: ${flashcard.answer}.` : ''} Activate to ${flashcard.revealed ? 'hide' : 'reveal'} the answer`"
          :aria-pressed="flashcard.revealed ? 'true' : 'false'"
          @click="toggleFlashcard(index)"
          @keyup.enter="toggleFlashcard(index)"
          @keydown.space.prevent
          @keyup.space.prevent="toggleFlashcard(index)"
        >
          <div
            :class="['flashcard-inner', flashcard.revealed ? 'revealed' : '']"
          >
            <div
              class="flashcard-front"
              :aria-hidden="flashcard.revealed ? 'true' : 'false'"
            >
              <span class="flashcard-face-label">
                Question · {{ index + 1 }}/{{ flashcards.length }}
              </span>
              <p class="flashcard-text">{{ flashcard.question }}</p>
              <span class="flashcard-hint">
                <v-icon size="14">mdi-gesture-tap</v-icon>
                Tap to reveal
              </span>
            </div>
            <div
              class="flashcard-back"
              :aria-hidden="flashcard.revealed ? 'false' : 'true'"
            >
              <span class="flashcard-face-label flashcard-face-label--back">
                Answer · {{ index + 1 }}/{{ flashcards.length }}
              </span>
              <p class="flashcard-text">{{ flashcard.answer }}</p>
              <span class="flashcard-hint flashcard-hint--back">
                <v-icon size="14">mdi-gesture-tap</v-icon>
                Tap to flip back
              </span>
            </div>
          </div>
        </div>
        <div class="flashcard-composer">
          <input
            v-model="flashcardQuestion"
            placeholder="Enter question"
            aria-label="Enter question"
            @keyup.enter="addFlashcard"
            required
          />
          <input
            v-model="flashcardAnswer"
            placeholder="Enter answer"
            aria-label="Enter answer"
            @keyup.enter="addFlashcard"
            required
          />
          <button @click="addFlashcard" class="action-button flashcard-add">
            <v-icon size="18">mdi-plus</v-icon>
            Add Flashcard
          </button>
        </div>
      </div>

      <!-- Full Calculator UI -->
      <div class="tool-card calculator-card">
        <div class="tool-header">
          <v-icon color="primary">mdi-calculator</v-icon>
          <h3>Calculator</h3>
        </div>
        <p class="tool-description">Quick calculations without leaving the page.</p>
        <div class="calculator">
          <div
            class="display"
            :class="{
              'display--empty': !calcDisplay,
              'display--error': calcDisplay === 'Error',
            }"
            role="status"
            :aria-label="
              calcDisplay ? `Calculator display: ${calcDisplay}` : 'Calculator display: empty'
            "
          >
            <p>{{ calcDisplay || "0" }}</p>
          </div>
          <div class="buttons">
            <button @click="pressButton('7')">7</button>
            <button @click="pressButton('8')">8</button>
            <button @click="pressButton('9')">9</button>
            <button
              class="calc-operator"
              aria-label="Divide"
              @click="pressButton('/')"
            >
              ÷
            </button>
            <button @click="pressButton('4')">4</button>
            <button @click="pressButton('5')">5</button>
            <button @click="pressButton('6')">6</button>
            <button
              class="calc-operator"
              aria-label="Multiply"
              @click="pressButton('*')"
            >
              ×
            </button>
            <button @click="pressButton('1')">1</button>
            <button @click="pressButton('2')">2</button>
            <button @click="pressButton('3')">3</button>
            <button
              class="calc-operator"
              aria-label="Subtract"
              @click="pressButton('-')"
            >
              −
            </button>
            <button @click="pressButton('0')">0</button>
            <button aria-label="Decimal point" @click="pressButton('.')">
              .
            </button>
            <button class="calc-equals" aria-label="Equals" @click="calculateResult">
              =
            </button>
            <button
              class="calc-operator"
              aria-label="Add"
              @click="pressButton('+')"
            >
              +
            </button>
            <button class="calc-clear" aria-label="Clear" @click="clearDisplay">
              C
            </button>
            <button
              class="calc-function"
              aria-label="Percent"
              @click="pressButton('%')"
            >
              %
            </button>
            <button
              class="calc-function"
              aria-label="Square root"
              @click="calculateSquareRoot"
            >
              √
            </button>
            <button
              class="calc-function"
              aria-label="Power"
              @click="pressButton('^')"
            >
              ^
            </button>
          </div>
        </div>
      </div>

      <!-- Random Study Tip Generator -->
      <div class="tool-card tip-card">
        <div class="tool-header">
          <v-icon color="primary">mdi-lightbulb</v-icon>
          <h3>Study Tips</h3>
        </div>
        <p class="tool-description">A practical tip whenever you need one.</p>
        <div v-if="studyTip" class="tip-panel" aria-live="polite">
          <span class="tip-panel-icon" aria-hidden="true">
            <v-icon size="20">mdi-lightbulb-on-outline</v-icon>
          </span>
          <p class="tip-text">{{ studyTip }}</p>
        </div>
        <div v-else class="tip-empty">
          <p class="tip-empty-text">
            Tap below and a practical study tip will appear here.
          </p>
        </div>
        <button @click="generateStudyTip" class="action-button tip-button">
          <v-icon size="18">mdi-lightbulb-outline</v-icon>
          {{ studyTip ? "Another Tip" : "Get Study Tip" }}
        </button>
      </div>

      <!-- Chat with AI Tool -->
      <div class="tool-card chat-ai-card">
        <div class="tool-header">
          <v-icon color="primary">mdi-robot</v-icon>
          <h3>AI Assistant</h3>
        </div>
        <p class="tool-description">
          Ask questions and get study help. Chat is kept in this tab only —
          not saved.
        </p>
        <div class="card-content">
          <div ref="chatBox" class="chat-box" aria-live="polite">
            <div
              v-if="chatMessages.length === 0 && !isLoadingAI"
              class="chat-empty"
            >
              <span class="chat-empty-icon">
                <v-icon size="28">mdi-robot-outline</v-icon>
              </span>
              <p class="chat-empty-title">Ask anything</p>
              <p class="chat-empty-text">
                Type a question below and the assistant will reply here.
              </p>
            </div>
            <div
              v-for="(message, index) in chatMessages"
              :key="index"
              class="chat-row"
              :class="message.isUser ? 'chat-row--user' : 'chat-row--ai'"
            >
              <span
                v-if="!message.isUser"
                class="chat-avatar"
                aria-hidden="true"
              >
                <v-icon size="16">mdi-robot</v-icon>
              </span>
              <div
                :class="[
                  'chat-message',
                  message.isUser ? 'user-message' : 'ai-message',
                ]"
              >
                <p v-if="message.isUser">{{ message.text }}</p>
                <div
                  v-else-if="message.htmlText"
                  class="ai-markdown"
                  v-html="message.htmlText"
                ></div>
                <p v-else>{{ message.text }}</p>
              </div>
            </div>

            <!-- Show a loading spinner if the AI is processing -->
            <div v-if="isLoadingAI" class="chat-row chat-row--ai">
              <span class="chat-avatar" aria-hidden="true">
                <v-icon size="16">mdi-robot</v-icon>
              </span>
              <div class="chat-message ai-message chat-thinking">
                <span class="loading-spinner" aria-hidden="true"></span>
                <span>AI is thinking…</span>
              </div>
            </div>
          </div>
        </div>
        <div class="chat-composer">
          <input
            @keyup.enter="sendMessage"
            v-model="userMessage"
            placeholder="Type your message..."
            aria-label="Type your message"
            class="chat-input"
          />
          <button
            @click="sendMessage"
            class="action-button chat-send"
            :disabled="isLoadingAI"
          >
            <v-icon size="18">mdi-send</v-icon>
            {{ isLoadingAI ? "Sending…" : "Send" }}
          </button>
        </div>
      </div>

      <div class="tool-card weather-card">
        <div class="tool-header">
          <v-icon color="primary">mdi-weather-partly-cloudy</v-icon>
          <h3>Weather</h3>
        </div>
        <p class="tool-description">Check conditions before you head out.</p>
        <div class="weather-composer">
        <div class="input-suggestions-container">
          <!-- Input Field for City -->
          <input
            v-model="city"
            type="text"
            placeholder="Enter city" aria-label="Enter city"
            @input="onCityInput"
            @keyup.enter="getWeather"
            required
          />

          <!-- City Suggestions Dropdown -->
          <ul v-if="citySuggestions.length" class="suggestions-list">
            <li
              v-for="(suggestion, index) in citySuggestions"
              :key="index"
            >
              <button
                type="button"
                class="suggestion-option"
                @click="selectCity(suggestion)"
              >
                {{ suggestion.displayName }}
              </button>
            </li>
          </ul>
        </div>
        <button
          @click="getWeather"
          class="action-button weather-check"
          :disabled="isLoadingWeather"
        >
          <v-icon size="18">mdi-weather-partly-cloudy</v-icon>
          {{ isLoadingWeather ? "Checking…" : "Check Weather" }}
        </button>
        </div>

        <!-- Show loading spinner while fetching weather -->
        <div v-if="isLoadingWeather" class="weather-loading" aria-live="polite">
          <span class="loading-spinner" aria-hidden="true"></span>
          <p>Loading weather data…</p>
        </div>

        <p
          v-if="weatherError && !isLoadingWeather"
          class="tool-error"
          role="alert"
        >
          {{ weatherError }}
        </p>

        <!-- Display weather details -->
        <div
          v-if="weather && weather.city && !isLoadingWeather"
          class="weather-info"
        >
          <!-- Render SVG weather icon based on condition -->
          <div class="weather-icon">
            <svg width="50" height="50" viewBox="0 0 24 24">
              <path :d="getWeatherIcon(weather.condition)" />
            </svg>
          </div>
          <div class="weather-details">
            <p class="weather-city">{{ weather.city }}</p>
            <p class="weather-temp">{{ weather.temp }}°C</p>
            <p class="weather-condition">{{ weather.condition }}</p>
          </div>
        </div>
      </div>

      <div class="tool-card notes-card">
        <div class="tool-header">
          <v-icon color="primary">mdi-note-text</v-icon>
          <h3>Quick Notes</h3>
        </div>
        <p class="tool-description">
          Jot down thoughts for this session. Notes are kept in this tab only
          — not saved after you leave.
        </p>
        <div class="notes-composer">
          <textarea
            v-model="noteContent"
            placeholder="Type your note here..."
            aria-label="Type your note here"
            class="notes-textarea"
            @keyup.enter="saveNote"
          ></textarea>
          <button @click="saveNote" class="action-button notes-save">
            <v-icon size="18">mdi-plus</v-icon>
            Add Note
          </button>
        </div>
        <div v-if="savedNotes.length === 0" class="notes-empty">
          <span class="notes-empty-icon">
            <v-icon size="28">mdi-note-text-outline</v-icon>
          </span>
          <p class="notes-empty-title">No notes yet</p>
          <p class="notes-empty-text">
            Write something above and add it to see it here.
          </p>
        </div>
        <div class="saved-notes" v-else>
          <h4 class="saved-notes-heading">
            Notes this session
            <span class="saved-notes-count">{{ savedNotes.length }}</span>
          </h4>
          <div class="notes-list">
            <article
              class="note-item"
              v-for="(note, index) in savedNotes"
              :key="index"
            >
              <span class="note-accent" aria-hidden="true" />
              <p class="note-text">{{ note }}</p>
              <button
                @click="deleteNote(index)"
                class="delete-note-button"
                :aria-label="`Delete note ${index + 1}: ${note}`"
              >
                <v-icon size="16">mdi-trash-can-outline</v-icon>
                Delete
              </button>
            </article>
          </div>
        </div>
      </div>

      <div class="tool-card motivation-card">
        <div class="tool-header">
          <v-icon color="primary">mdi-heart</v-icon>
          <h3>Daily Motivation</h3>
        </div>
        <p class="tool-description">A short quote to keep momentum going.</p>
        <figure
          class="motivation-panel"
          v-if="motivationalQuote"
          aria-live="polite"
        >
          <span class="motivation-quote-mark" aria-hidden="true">“</span>
          <blockquote class="motivation-text">
            {{ motivationalQuote }}
          </blockquote>
        </figure>
        <button @click="getMotivation" class="action-button motivation-button">
          <v-icon size="18">mdi-refresh</v-icon>
          New Quote
        </button>
      </div>

      <!-- Time Tracker -->
      <div class="tool-card time-tracker-card">
        <div class="tool-header">
          <v-icon color="primary">mdi-clock-time-four</v-icon>
          <h3>Study Time Tracker</h3>
        </div>
        <p class="tool-description">Measure how long you study today.</p>
        <div class="card-content">
          <div v-if="!isTrackingTime" class="tracker-idle">
            <span class="tracker-icon" aria-hidden="true">
              <v-icon size="28">mdi-timer-outline</v-icon>
            </span>
            <p class="tracker-idle-text">
              Track your study time today
            </p>
            <button
              @click="startTimeTracking"
              class="action-button tracker-button"
            >
              <v-icon size="18">mdi-play</v-icon>
              Start Tracking
            </button>
          </div>
          <div v-else class="tracker-running">
            <p class="tracker-status">
              <span class="tracker-dot" aria-hidden="true" />
              Tracking now
            </p>
            <div
              class="tracked-time"
              role="timer"
              :aria-label="`Elapsed study time: ${trackedTime}`"
            >
              {{ trackedTime }}
            </div>
            <button
              @click="stopTimeTracking"
              class="action-button stop-button tracker-button"
            >
              <v-icon size="18">mdi-stop</v-icon>
              Stop Tracking
            </button>
          </div>
          <div v-if="totalStudyTimeToday" class="total-time">
            <p>
              <strong>Total today:</strong> {{ totalStudyTimeToday }}
            </p>
          </div>
        </div>
      </div>

      <!-- Quick Link Bookmarks -->
      <div class="tool-card bookmarks-card">
        <div class="tool-header">
          <v-icon color="primary">mdi-bookmark-multiple</v-icon>
          <h3>Quick Bookmarks</h3>
        </div>
        <p class="tool-description">
          Save links you return to often. Bookmarks are stored in this
          browser.
        </p>
        <div class="card-content">
          <div class="bookmark-input">
            <input
              v-model="newBookmarkName"
              placeholder="Bookmark name"
              aria-label="Bookmark name"
              @keyup.enter="addBookmark"
            />
            <input
              v-model="newBookmarkUrl"
              placeholder="URL (https://… or example.com:8080)"
              aria-label="Bookmark URL"
              :aria-invalid="bookmarkError ? 'true' : 'false'"
              aria-describedby="bookmark-error"
              @keyup.enter="addBookmark"
            />
            <button @click="addBookmark" class="action-button bookmark-add">
              <v-icon size="18">mdi-bookmark-plus-outline</v-icon>
              Add Bookmark
            </button>
          </div>
          <p
            v-if="bookmarkError"
            id="bookmark-error"
            class="tool-error"
            role="alert"
          >
            {{ bookmarkError }}
          </p>
          <p v-if="bookmarks.length > 0" class="bookmarks-count">
            {{ bookmarks.length }}
            {{ bookmarks.length === 1 ? "saved link" : "saved links" }}
          </p>
          <div v-if="bookmarks.length === 0" class="bookmarks-empty">
            <span class="bookmarks-empty-icon">
              <v-icon size="28">mdi-bookmark-outline</v-icon>
            </span>
            <p class="bookmarks-empty-title">No bookmarks yet</p>
            <p class="bookmarks-empty-text">
              Add a name and URL above to save your first link.
            </p>
          </div>
          <ul v-else class="bookmarks-list">
            <li
              v-for="(bookmark, index) in bookmarks"
              :key="index"
              class="bookmark-item"
            >
              <component
                :is="bookmarkHref(bookmark.url) ? 'a' : 'span'"
                :href="bookmarkHref(bookmark.url) || undefined"
                :target="bookmarkHref(bookmark.url) ? '_blank' : undefined"
                :rel="
                  bookmarkHref(bookmark.url)
                    ? 'noopener noreferrer'
                    : undefined
                "
                class="bookmark-link"
              >
                <span class="bookmark-icon" aria-hidden="true">
                  <v-icon size="18">mdi-link-variant</v-icon>
                </span>
                <span class="bookmark-meta">
                  <span class="bookmark-name">{{ bookmark.name }}</span>
                  <span class="bookmark-url">
                    {{ bookmark.url }}
                    <template v-if="!bookmarkHref(bookmark.url)">
                      (blocked: not a valid http(s) link)
                    </template>
                  </span>
                </span>
                <v-icon
                  v-if="bookmarkHref(bookmark.url)"
                  size="16"
                  class="bookmark-open"
                  aria-hidden="true"
                >
                  mdi-open-in-new
                </v-icon>
              </component>
              <button
                @click="deleteBookmark(index)"
                class="delete-btn"
                :aria-label="`Delete bookmark: ${bookmark.name}`"
              >
                <v-icon size="16">mdi-trash-can-outline</v-icon>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
    </section>
  </div>
</template><script>
import api from "../api";
import { mapState } from "vuex";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { safeHttpUrl } from "../utils/url";
import {
  mdiWeatherSunny,
  mdiWeatherRainy,
  mdiWeatherCloudy,
  mdiWeatherSnowy,
  mdiWeatherLightning,
  mdiWeatherFog,
  mdiWeatherPartlyCloudy,
} from "@mdi/js";

export default {
  data() {
    return {
      username: "",
      currentDateTime: "", // For displaying current date and time
      timerInterval: null, // To manage the interval for updating date and time
      mood: "",
      citySuggestions: [],
      musicRecommendations: [],
      isTimerRunning: false,
      timeLeft: "25:00",
      interval: null,
      minutes: 25,
      seconds: 0,
      totalTime: 25 * 60, // Total time in seconds for 25 minutes
      elapsed: 0, // Time elapsed in seconds
      progress: 339.292, // Full circumference of the circle
      newTask: "",
      tasks: [],
      flashcardQuestion: "",
      flashcardAnswer: "",
      flashcards: [],
      calcDisplay: "",
      studyTip: "",
      userMessage: "",
      chatMessages: [], // Initialize chatMessages as an empty array
      sessionId: `quest-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      motivationalQuote: "",
      weather: null,
      savedNotes: [],
      noteContent: "",
      city: "",
      isLoadingAI: false,
      isLoadingMusic: false,
      isTrackingTime: false,
      trackedTime: "00:00:00",
      trackingInterval: null,
      trackingSeconds: 0,
      totalStudyTimeToday: "",
      newBookmarkName: "",
      newBookmarkUrl: "",
      bookmarks: [],
      isLoadingWeather: false,
      musicError: "",
      weatherError: "",
      bookmarkError: "",
      pomodoroComplete: false,
      citySuggestionTimer: null,
      citySuggestionSeq: 0,
    };
  },
  computed: {
    ...mapState(["token"]), // Map the token from Vuex store
    progressCircleOffset() {
      // Ring fills as the session elapses, matching
      // pomodoroPercentComplete: offset = circumference at 0%
      // (empty ring), 0 at 100% (full ring).
      const remainingTime = this.minutes * 60 + this.seconds;
      const remainingFraction = this.totalTime
        ? remainingTime / this.totalTime
        : 1;
      return 339.292 * remainingFraction; // 339.292 is the circumference
    },
    // Percent of the session elapsed (not remaining). Derived from the
    // clock values, not the ring's stroke-dashoffset (`progress`), whose
    // initial/reset value would otherwise invert the readout.
    pomodoroPercentComplete() {
      if (!this.totalTime) return 0;
      const remainingTime = Math.min(
        Math.max(this.minutes * 60 + this.seconds, 0),
        this.totalTime,
      );
      return Math.round(
        ((this.totalTime - remainingTime) / this.totalTime) * 100,
      );
    },
  },
  created() {
    this.fetchUsername();
    this.updateDateTime();
    this.timerInterval = setInterval(this.updateDateTime, 1000);
    this.getMotivation(); // Load initial quote
    this.loadBookmarks();
    this.loadTotalStudyTime();
    // Auth is enforced by the router guard (requiresAuth on /home).
  },
  beforeUnmount() {
    clearInterval(this.timerInterval); // Clear interval on component destruction
    clearInterval(this.interval); // Pomodoro timer
    clearInterval(this.trackingInterval); // Study-time tracker
    clearTimeout(this.citySuggestionTimer);
  },
  methods: {
    updateDateTime() {
      const now = new Date();

      // Get day of the week, month, day with ordinal suffix, year, and time
      const dayOfWeek = new Intl.DateTimeFormat("en-US", {
        weekday: "long",
      }).format(now);
      const month = new Intl.DateTimeFormat("en-US", { month: "long" }).format(
        now,
      );
      const day = now.getDate();
      const year = now.getFullYear();

      // Helper function to add ordinal suffix to day
      const getOrdinalSuffix = (day) => {
        if (day > 3 && day < 21) return `${day}th`; // Special case for teens
        switch (day % 10) {
          case 1:
            return `${day}st`;
          case 2:
            return `${day}nd`;
          case 3:
            return `${day}rd`;
          default:
            return `${day}th`;
        }
      };

      // Format time as hh:mm:ss AM/PM
      const hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, "0");
      const seconds = now.getSeconds().toString().padStart(2, "0");
      const amPm = hours >= 12 ? "PM" : "AM";
      const formattedTime = `${hours % 12 || 12}:${minutes}:${seconds} ${amPm}`;

      // Format the full date and time string
      this.currentDateTime = `${dayOfWeek}, ${month} ${getOrdinalSuffix(day)}, ${year} - ${formattedTime}`;
    },
    onCityInput() {
      clearTimeout(this.citySuggestionTimer);
      this.citySuggestionTimer = setTimeout(this.fetchCitySuggestions, 300);
    },
    async fetchCitySuggestions() {
      const query = this.city.trim();
      const seq = ++this.citySuggestionSeq;
      if (query.length < 2) {
        this.citySuggestions = [];
        return;
      }
      try {
        const response = await api.get(
          `/cities?query=${encodeURIComponent(query)}`,
        );
        if (seq !== this.citySuggestionSeq) return; // Stale response
        this.citySuggestions = (response.data.cities || []).map((city) => ({
          displayName: `${city.name}, ${city.state ? city.state + ", " : ""}${city.country}`,
          fullCity: city,
        }));
      } catch (error) {
        if (seq !== this.citySuggestionSeq) return;
        console.error("Error fetching city suggestions:", error);
        this.citySuggestions = [];
      }
    },
    selectCity(suggestion) {
      clearTimeout(this.citySuggestionTimer);
      this.citySuggestionSeq++; // Ignore any in-flight suggestions
      this.city = suggestion.fullCity.name; // Set the input value to just the city name
      this.citySuggestions = []; // Clear suggestions after selection
      this.getWeather(); // Fetch the weather data based on the selected city
    },
    async fetchUsername() {
      try {
        const token = this.token;
        if (!token) {
          console.error("Authorization token not found.");
          this.username = "Guest";
          return;
        }

        // Make an API request to get the user's profile
        const response = await api.get(
          "/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        // Check if response is successful and contains the user object
        if (response.data.success && response.data.user) {
          this.username = response.data.user.name || "Guest";
        } else {
          console.error("Failed to retrieve user profile");
          this.username = "Guest";
        }
      } catch (error) {
        console.error("Error fetching user profile:", error.message);
        this.username = "Guest";
      }
    },
    async sendMessage() {
      const message = this.userMessage.trim();
      if (message && !this.isLoadingAI) {
        // Add the user's message to the chat history
        this.chatMessages.push({ text: message, isUser: true });
        this.userMessage = "";
        this.isLoadingAI = true;
        this.scrollChatToBottom();

        try {
          // Make the API call to get the AI's response
          const response = await api.post(
            "/ai-chat",
            { sessionId: this.sessionId, message },
            { headers: { Authorization: `Bearer ${this.token}` } },
          );

          // If the API response is successful, parse the response as markdown
          if (response.data.success && response.data.response) {
            const markdownText = response.data.response;
            const htmlText = DOMPurify.sanitize(marked(markdownText));

            this.chatMessages.push({
              text: markdownText,
              htmlText,
              isUser: false,
            }); // Store both raw and HTML formats
          } else {
            const text =
              "I'm sorry, I couldn't get a response from the AI. Please try again.";
            this.chatMessages.push({ text, htmlText: text, isUser: false });
          }
        } catch (error) {
          console.error("Error fetching AI response:", error.message);
          const text =
            "Error: Could not connect to the AI service. Please try again.";
          this.chatMessages.push({ text, htmlText: text, isUser: false });
        } finally {
          this.isLoadingAI = false; // Reset loading state
          this.scrollChatToBottom();
        }
      }
    },
    scrollChatToBottom() {
      this.$nextTick(() => {
        const box = this.$refs.chatBox;
        if (box) box.scrollTop = box.scrollHeight;
      });
    },
    safeHttpUrl,
    toggleTimer() {
      if (this.isTimerRunning) {
        clearInterval(this.interval);
        this.isTimerRunning = false;
      } else {
        this.startTimer();
      }
    },
    startTimer() {
      if (this.isTimerRunning) return;
      if (this.pomodoroComplete || (this.minutes === 0 && this.seconds === 0)) {
        this.resetTimer();
      }
      this.isTimerRunning = true;
      this.interval = setInterval(() => {
        if (this.seconds === 0 && this.minutes === 0) {
          clearInterval(this.interval);
          this.isTimerRunning = false;
          this.pomodoroComplete = true;
        } else {
          if (this.seconds === 0) {
            this.seconds = 59;
            this.minutes--;
          } else {
            this.seconds--;
          }

          // Update the timeLeft and progress dynamically
          this.timeLeft = `${this.formatTime(this.minutes)}:${this.formatTime(this.seconds)}`;
          this.progress = this.progressCircleOffset; // Update the progress value
        }
      }, 1000);
    },
    formatTime(time) {
      return time < 10 ? `0${time}` : time;
    },
    resetTimer() {
      clearInterval(this.interval);
      this.isTimerRunning = false;
      this.pomodoroComplete = false;
      this.minutes = 25;
      this.seconds = 0;
      this.timeLeft = "25:00";
      this.elapsed = 0;
      this.progress = 339.292; // Reset progress to full circumference
    },
    addTask() {
      if (this.newTask.trim()) {
        this.tasks.push(this.newTask.trim());
        this.newTask = "";
      }
    },
    removeTask(index) {
      this.tasks.splice(index, 1);
    },
    addFlashcard() {
      if (this.flashcardQuestion.trim() && this.flashcardAnswer.trim()) {
        this.flashcards.push({
          question: this.flashcardQuestion.trim(),
          answer: this.flashcardAnswer.trim(),
          revealed: false,
        });
        this.flashcardQuestion = "";
        this.flashcardAnswer = "";
      }
    },
    toggleFlashcard(index) {
      this.flashcards[index].revealed = !this.flashcards[index].revealed;
    },
    async getMusicRecommendations() {
      if (this.isLoadingMusic) return;
      const mood = this.mood.trim();
      if (!mood) {
        this.musicError = "Enter a mood or song first.";
        return;
      }
      this.musicError = "";
      try {
        this.isLoadingMusic = true;

        const token = localStorage.getItem("token");
        if (!token) {
          this.musicError =
            "You need to be signed in to get music recommendations.";
          return;
        }
        const response = await api.get(
          `/music?searchTerm=${encodeURIComponent(mood)}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (response.data.success) {
          this.musicRecommendations = response.data.recommendations || [];
          if (this.musicRecommendations.length === 0) {
            this.musicError = `No tracks found for "${mood}". Try another mood or song.`;
          }
        } else {
          this.musicError =
            "Music recommendations could not be loaded. Please try again.";
        }
      } catch (error) {
        console.error("Error fetching music recommendations:", error);
        this.musicError =
          "Music recommendations could not be loaded. Please try again.";
      } finally {
        this.isLoadingMusic = false;
      }
    },
    getWeatherIcon(condition) {
      // Map weather condition to MDI icons
      const iconMapping = {
        Clear: mdiWeatherSunny,
        Rain: mdiWeatherRainy,
        Clouds: mdiWeatherCloudy,
        Snow: mdiWeatherSnowy,
        Thunderstorm: mdiWeatherLightning,
        Drizzle: mdiWeatherPartlyCloudy,
        Mist: mdiWeatherFog,
        Fog: mdiWeatherFog,
      };
      return iconMapping[condition] || mdiWeatherPartlyCloudy;
    },
    async getWeather() {
      if (this.isLoadingWeather) return;
      const cityQuery = this.city.trim();
      if (!cityQuery) {
        this.weatherError = "Please enter a city name.";
        return;
      }
      this.weatherError = "";
      try {
        this.isLoadingWeather = true;

        // Call the backend API for weather data
        const response = await api.get(
          `/weather?city=${encodeURIComponent(cityQuery)}`,
        );

        // Check if the response was successful and contains data
        if (response.data.success && response.data.data) {
          const { city, temp, condition } = response.data.data;
          this.weather = {
            city,
            temp: Math.round(temp), // Round temperature to nearest integer
            condition,
          };
        } else {
          this.weatherError =
            "Weather data could not be retrieved. Please try again.";
        }
      } catch (error) {
        console.error("Error fetching weather data:", error);
        this.weatherError =
          "Failed to retrieve weather data. Please check your city name and try again.";
      } finally {
        this.isLoadingWeather = false;
      }
    },
    saveNote() {
      if (this.noteContent.trim()) {
        this.savedNotes.push(this.noteContent.trim()); // Append the new note
        this.noteContent = ""; // Clear the input
      }
    },
    deleteNote(index) {
      this.savedNotes.splice(index, 1); // Remove note at the specified index
    },
    getMotivation() {
      const quotes = [
        "Believe you can and you're halfway there.",
        "Success is not final, failure is not fatal: It is the courage to continue that counts.",
        "Hardships often prepare ordinary people for an extraordinary destiny.",
        "Don't watch the clock; do what it does. Keep going.",
        "The only limit to our realization of tomorrow will be our doubts of today.",
        "It always seems impossible until it’s done.",
        "Dream big and dare to fail.",
        "Act as if what you do makes a difference. It does.",
        "The future depends on what you do today.",
        "You are never too old to set another goal or to dream a new dream.",
        "Keep your face always toward the sunshine—and shadows will fall behind you.",
        "Start where you are. Use what you have. Do what you can.",
        "Success is stumbling from failure to failure with no loss of enthusiasm.",
        "What lies behind us and what lies before us are tiny matters compared to what lies within us.",
        "Opportunities don't happen. You create them.",
        "The harder the conflict, the greater the triumph.",
        "Don't be pushed around by the fears in your mind. Be led by the dreams in your heart.",
        "Happiness is not something ready-made. It comes from your own actions.",
        "Life is 10% what happens to us and 90% how we react to it.",
        "Do something today that your future self will thank you for.",
        "Courage doesn’t always roar. Sometimes it’s the quiet voice at the end of the day saying, ‘I will try again tomorrow.’",
        "The way to get started is to quit talking and begin doing.",
        "Don't let yesterday take up too much of today.",
        "You don’t have to be great to start, but you have to start to be great.",
        "Believe in yourself and all that you are. Know that there is something inside you that is greater than any obstacle.",
        "If you want something you’ve never had, you must be willing to do something you’ve never done.",
        "Challenges are what make life interesting, and overcoming them is what makes life meaningful.",
        "You are braver than you believe, stronger than you seem, and smarter than you think.",
        "The best way to predict the future is to create it.",
        "Success is not the key to happiness. Happiness is the key to success.",
        "Small steps in the right direction can turn out to be the biggest step of your life.",
        "A journey of a thousand miles begins with a single step.",
        "Failure is the opportunity to begin again, this time more intelligently.",
        "Great things never come from comfort zones.",
        "Strive for progress, not perfection.",
        "Doubt kills more dreams than failure ever will.",
        "Your limitation—it’s only your imagination.",
        "Push yourself, because no one else is going to do it for you.",
        "Dream it. Wish it. Do it.",
        "It’s going to be hard, but hard does not mean impossible.",
        "Don’t stop when you’re tired. Stop when you’re done.",
        "Wake up with determination. Go to bed with satisfaction.",
        "Do something today that will make your future self proud.",
        "Little things make big days.",
        "Don’t wait for opportunity. Create it.",
        "Failure is not the opposite of success; it’s part of success.",
        "We don’t grow when things are easy; we grow when we face challenges.",
        "Work hard in silence. Let your success be your noise.",
        "If it doesn’t challenge you, it won’t change you.",
        "Success usually comes to those who are too busy to be looking for it.",
        "Never give up on a dream just because of the time it will take to accomplish it. The time will pass anyway.",
        "The secret of getting ahead is getting started.",
        "What you get by achieving your goals is not as important as what you become by achieving your goals.",
        "The expert in anything was once a beginner.",
        "Don’t be afraid to give up the good to go for the great.",
        "Your time is limited, so don’t waste it living someone else’s life.",
        "I am not a product of my circumstances. I am a product of my decisions.",
        "Do what you can with all you have, wherever you are.",
        "Perseverance is not a long race; it is many short races one after the other.",
        "Success is how high you bounce when you hit bottom.",
        "Don’t count the days; make the days count.",
        "Strength doesn’t come from what you can do. It comes from overcoming the things you once thought you couldn’t.",
        "You miss 100% of the shots you don’t take.",
        "In the middle of every difficulty lies opportunity.",
        "Be so good they can’t ignore you.",
        "Believe in the power of yet: ‘I don’t understand this… yet.’",
        "Hustle until your haters ask if you’re hiring.",
        "Fall seven times, stand up eight.",
        "You are capable of amazing things.",
        "Success isn’t about how much money you make; it’s about the difference you make in people’s lives.",
        "Start each day with a positive thought and a grateful heart.",
        "Focus on being productive instead of busy.",
        "The best way to achieve your dreams is to wake up.",
      ];
      this.motivationalQuote =
        quotes[Math.floor(Math.random() * quotes.length)];
    },
    generateStudyTip() {
      const tips = [
        "Take regular breaks to stay fresh.",
        "Stay hydrated and eat healthy snacks.",
        "Practice active recall for better retention.",
        "Set realistic study goals and stick to them.",
        "Teach what you've learned to others.",
        "Use mnemonic devices to remember complex information.",
        "Organize your study space to minimize distractions.",
        "Set specific times for studying and stick to a schedule.",
        "Review your notes within 24 hours to reinforce learning.",
        "Break down large tasks into smaller, manageable steps.",
        "Use flashcards for quick review and memorization.",
        "Study in intervals with the Pomodoro technique (25 mins work, 5 mins break).",
        "Test yourself frequently to gauge your understanding.",
        "Summarize what you’ve learned in your own words.",
        "Use visualization techniques to connect concepts.",
        "Group similar topics together to improve understanding.",
        "Listen to instrumental music or white noise to stay focused.",
        "Create mind maps to visually organize information.",
        "Turn off notifications on your phone to stay focused.",
        "Reward yourself after completing study sessions.",
        "Experiment with different learning techniques to find what works best for you.",
        "Get enough sleep to consolidate what you’ve learned.",
        "Stay positive and remind yourself of your goals.",
        "Study with a friend or in a group for collaborative learning.",
        "Use digital tools like apps and websites to stay organized.",
        "Keep a dedicated notebook or folder for each subject.",
        "Color-code your notes for better visual recall.",
        "Set daily, weekly, and monthly goals to track your progress.",
        "Revise your notes regularly to reinforce learning.",
        "Practice past exams to get familiar with the question format.",
        "Avoid multitasking—focus on one topic at a time.",
        "Use spaced repetition to retain information longer.",
        "Record yourself explaining a topic and play it back to review.",
        "Read aloud while studying to enhance memory.",
        "Relate what you're studying to real-world examples.",
        "Study the hardest subjects first when your energy is high.",
        "Use apps like Quizlet or Anki to create digital flashcards.",
        "Set timers to avoid burnout and stay disciplined.",
        "Turn complex topics into simple analogies to better understand them.",
        "Keep a study journal to reflect on your progress.",
        "Sit in a chair and desk instead of studying on your bed.",
        "Use diagrams and charts to simplify complex ideas.",
        "Break your notes into bullet points for easier review.",
        "Find online lectures or tutorials for difficult topics.",
        "Join a study group to share ideas and learn collaboratively.",
        "Use positive affirmations to boost your confidence.",
        "Take handwritten notes instead of typing—they improve retention.",
        "Visualize your goals to stay motivated.",
        "Take a short walk after studying to clear your mind.",
        "Ask questions if you're struggling to understand something.",
        "Use a to-do list to prioritize your study tasks.",
        "Avoid caffeine late at night to ensure quality sleep.",
        "Review your syllabus or curriculum to stay aligned with objectives.",
        "Use sticky notes to highlight key points in your study space.",
        "Divide long study sessions into themed blocks.",
        "Find a study buddy to stay accountable.",
        "Use a whiteboard to brainstorm and connect ideas.",
        "Keep your study sessions distraction-free by using website blockers.",
        "Review material just before sleeping—it helps with retention.",
        "Learn by teaching—explain topics to someone else.",
        "Use acronyms or rhymes to memorize lists.",
        "Create summaries for every chapter or topic you cover.",
        "Alternate subjects to keep your brain engaged.",
        "Stay consistent by studying at the same time each day.",
        "Keep healthy snacks like nuts or fruits nearby for quick energy.",
        "Study in a quiet, well-lit environment for better focus.",
        "Take deep breaths to stay calm during stressful sessions.",
        "Learn the meanings behind concepts instead of rote memorization.",
        "Experiment with different seating arrangements for comfort.",
        "Find motivational quotes and keep them visible in your study area.",
        "Reward yourself with small treats after finishing a session.",
        "Avoid overloading your schedule; give yourself time to relax.",
        "Identify your peak productivity hours and study during that time.",
        "Reduce screen time before bed to improve sleep quality.",
        "Try different learning styles—visual, auditory, or kinesthetic.",
        "Stay curious and ask, 'Why does this work?' to deepen understanding.",
        "Avoid procrastination by setting firm deadlines.",
        "Work on improving your weak areas first.",
        "Break study topics into small, digestible chunks.",
        "Use online resources like YouTube or Khan Academy for tutorials.",
        "Mix up your study environment to prevent monotony.",
        "Maintain a balance between study, exercise, and social time.",
        "Create a positive association with studying by making it enjoyable.",
        "Write practice questions to test yourself later.",
        "Revise frequently to move information to long-term memory.",
        "Switch between high-effort and low-effort tasks to prevent burnout.",
        "Limit social media usage during study hours.",
        "Identify and eliminate bad study habits.",
      ];
      this.studyTip = tips[Math.floor(Math.random() * tips.length)];
    },
    pressButton(value) {
      if (this.calcDisplay === "Error") {
        // Start fresh after an error instead of appending ("Error7");
        // an operator has nothing to operate on, so ignore it.
        if (/^[0-9]$/.test(value)) {
          this.calcDisplay = value;
        } else if (value === ".") {
          this.calcDisplay = "0.";
        }
        return;
      }
      this.calcDisplay += value; // Append the button's value to the display
    },
    calculateResult() {
      try {
        // Only digits and calculator operators may reach the evaluator
        if (!/^[0-9+\-*/().%^\s]+$/.test(this.calcDisplay)) {
          this.calcDisplay = "Error";
          return;
        }
        // Replace `^` with `**` for exponentiation
        let expression = this.calcDisplay.replace(/\^/g, "**");

        // Handle percentages: Replace "number%" with "number / 100"
        expression = expression.replace(/(\d+)%/g, "($1/100)");

        // Use Function constructor to safely evaluate the expression
        const result = Function(`"use strict"; return (${expression})`)();

        // Check if the result is a valid finite number (rejects 1/0 etc.)
        if (Number.isFinite(result)) {
          this.calcDisplay = result.toString();
        } else {
          this.calcDisplay = "Error";
        }
      } catch (e) {
        this.calcDisplay = "Error"; // Handle errors gracefully
      }
    },
    clearDisplay() {
      this.calcDisplay = ""; // Clear the display
    },
    calculateSquareRoot() {
      try {
        // Parse the current display value and calculate its square root
        const value = parseFloat(this.calcDisplay);
        if (!isNaN(value) && value >= 0) {
          this.calcDisplay = Math.sqrt(value).toString(); // Update display with the square root
        } else {
          this.calcDisplay = "Error"; // Handle invalid input
        }
      } catch (e) {
        this.calcDisplay = "Error"; // Handle unexpected errors
      }
    },
    navigateTo(path) {
      this.$router.push(path);
    },
    startTimeTracking() {
      if (this.isTrackingTime) return;
      this.isTrackingTime = true;
      this.trackingSeconds = 0;
      this.trackingInterval = setInterval(() => {
        this.trackingSeconds++;
        const hours = Math.floor(this.trackingSeconds / 3600);
        const minutes = Math.floor((this.trackingSeconds % 3600) / 60);
        const seconds = this.trackingSeconds % 60;
        this.trackedTime = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
      }, 1000);
    },
    stopTimeTracking() {
      this.isTrackingTime = false;
      if (this.trackingInterval) {
        clearInterval(this.trackingInterval);
      }
      // Save to local storage
      const today = new Date().toDateString();
      const stored = localStorage.getItem("studyTimeData");
      let timeData = {};
      try {
        timeData = stored ? JSON.parse(stored) : {};
      } catch (e) {
        timeData = {};
      }
      if (!timeData || typeof timeData !== "object") timeData = {};
      timeData[today] = (timeData[today] || 0) + this.trackingSeconds;
      localStorage.setItem("studyTimeData", JSON.stringify(timeData));
      this.loadTotalStudyTime();
      this.trackingSeconds = 0;
      this.trackedTime = "00:00:00";
    },
    loadTotalStudyTime() {
      const today = new Date().toDateString();
      const stored = localStorage.getItem("studyTimeData");
      if (stored) {
        let timeData = {};
        try {
          timeData = JSON.parse(stored);
        } catch (e) {
          timeData = {};
        }
        if (!timeData || typeof timeData !== "object") timeData = {};
        const totalSeconds = timeData[today] || 0;
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        this.totalStudyTimeToday = `${hours}h ${minutes}m`;
      }
    },
    // Normalize a user-entered/stored bookmark to a safe http(s) href, or
    // null. Bare hosts get https:// — including bare host:port values
    // (example.com:8080, localhost:5173), which look like a scheme to a
    // naive /^[a-z][\w+.-]*:/ test and were previously rejected. Explicit
    // non-http(s) schemes (javascript:, data:, …) and relative paths
    // (/foo, ./foo, docs/page) stay rejected; the final value is always
    // re-checked through safeHttpUrl.
    bookmarkHref(value) {
      if (typeof value !== "string") return null;
      const url = value.trim();
      // Whitespace/control chars/backslashes can smuggle a scheme past
      // checks (the URL parser strips some of them); never accept them.
      if (
        !url ||
        /[\s\\]/.test(url) ||
        [...url].some((ch) => ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127)
      ) {
        return null;
      }
      const direct = safeHttpUrl(url);
      if (direct) return direct;
      if (url.startsWith("//")) return safeHttpUrl("https:" + url);
      // host:port[/path] — host must be dotted or localhost so that
      // scheme-like values (javascript:123) are not treated as hosts.
      const hostPort = url.match(/^([^/:?#@]+):(\d+)(?:[/?#].*)?$/);
      if (hostPort) {
        const host = hostPort[1].toLowerCase();
        if (host === "localhost" || host.includes(".")) {
          return safeHttpUrl("https://" + url);
        }
        return null;
      }
      // Any other explicit scheme is not http(s) (safeHttpUrl failed).
      if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return null;
      // Relative paths are not bookmarks.
      if (/^[/?#.]/.test(url)) return null;
      const firstSegment = url.split(/[/?#]/)[0].toLowerCase();
      // Bare userinfo/email-like values are not hosts.
      if (firstSegment.includes("@")) return null;
      const hasPath = /[/?#]/.test(url);
      // A path is only accepted on a dotted host or localhost
      // (example.com/docs); docs/page is a relative path.
      if (
        hasPath &&
        firstSegment !== "localhost" &&
        !firstSegment.includes(".")
      ) {
        return null;
      }
      return safeHttpUrl("https://" + url);
    },
    addBookmark() {
      const name = this.newBookmarkName.trim();
      const url = this.newBookmarkUrl.trim();
      if (!name || !url) {
        this.bookmarkError = "Enter both a bookmark name and a URL.";
        return;
      }
      const href = this.bookmarkHref(url);
      if (!href) {
        this.bookmarkError =
          "Enter a valid URL, e.g. https://example.com or example.com:8080.";
        return;
      }
      this.bookmarkError = "";
      this.bookmarks.push({ name, url: href });
      localStorage.setItem("studyBookmarks", JSON.stringify(this.bookmarks));
      this.newBookmarkName = "";
      this.newBookmarkUrl = "";
    },
    deleteBookmark(index) {
      this.bookmarks.splice(index, 1);
      localStorage.setItem("studyBookmarks", JSON.stringify(this.bookmarks));
    },
    loadBookmarks() {
      const stored = localStorage.getItem("studyBookmarks");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          this.bookmarks = Array.isArray(parsed)
            ? parsed.filter(
                (b) =>
                  b &&
                  typeof b.name === "string" &&
                  typeof b.url === "string",
              )
            : [];
        } catch (e) {
          this.bookmarks = [];
        }
      }
    },
  },
};
</script>

<style scoped>
/*
 * Dashboard styles — Luxury Emerald tokens from src/assets/styles.css.
 * Poppins is loaded once via src/plugins/webfontloader.js.
 */

.home {
  width: 100%;
  min-height: 100%;
  background:
    radial-gradient(
      circle at 8% 0%,
      rgba(52, 211, 153, 0.1) 0%,
      transparent 34%
    ),
    radial-gradient(
      circle at 95% 4%,
      rgba(214, 178, 94, 0.07) 0%,
      transparent 30%
    ),
    var(--ss-bg);
  color: var(--ss-text);
}

/* ---- Header ---- */
.hero-section {
  max-width: var(--ss-container-max);
  margin: 0 auto;
  padding: var(--ss-space-12) var(--ss-space-8) var(--ss-space-8);
}

.hero-eyebrow {
  margin: 0 0 var(--ss-space-3);
  color: var(--ss-primary);
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-semibold);
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.hero-title {
  margin: 0 0 var(--ss-space-3);
  font-size: clamp(var(--ss-font-size-3xl), 4vw, var(--ss-font-size-4xl));
  font-weight: var(--ss-font-weight-extrabold);
  color: var(--ss-text);
}

.hero-description {
  max-width: 62ch;
  margin: 0 0 var(--ss-space-5);
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-lg);
}

.hero-subtitle {
  display: inline-block;
  margin: 0;
  padding: var(--ss-space-2) var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-pill);
  background: var(--ss-surface-variant);
  color: var(--ss-mint);
  font-size: var(--ss-font-size-sm);
  font-weight: var(--ss-font-weight-medium);
}

/* ---- Sections ---- */
.quick-access-section,
.tools-section {
  max-width: var(--ss-container-max);
  margin: 0 auto;
  padding: var(--ss-space-6) var(--ss-space-8) var(--ss-space-8);
}

.tools-section {
  padding-bottom: var(--ss-space-16);
}

.section-heading {
  margin-bottom: var(--ss-space-6);
}

.section-header {
  margin: 0 0 var(--ss-space-2);
  font-size: var(--ss-font-size-2xl);
  font-weight: var(--ss-font-weight-bold);
  color: var(--ss-text);
}

.section-description {
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-base);
}

/* ---- Quick access ---- */
.quick-access-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--ss-space-5);
}

.access-card {
  position: relative;
  padding: var(--ss-space-6);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-xl);
  background: var(--ss-surface);
  color: var(--ss-text);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    transform var(--ss-transition-base),
    border-color var(--ss-transition-base),
    background-color var(--ss-transition-base),
    box-shadow var(--ss-transition-base);
}

.access-card:hover {
  transform: translateY(-4px);
  border-color: var(--ss-border-strong);
  background: var(--ss-surface-hover);
  box-shadow: var(--ss-shadow-md);
}

.access-card:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
}

.access-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-bottom: var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background: rgba(52, 211, 153, 0.12);
  color: var(--ss-primary);
}

.access-card h3 {
  margin: 0 0 var(--ss-space-2);
  font-size: var(--ss-font-size-lg);
  font-weight: var(--ss-font-weight-bold);
  color: var(--ss-text);
}

.access-card p {
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: var(--ss-line-height-base);
}

.access-arrow {
  position: absolute;
  top: var(--ss-space-5);
  right: var(--ss-space-5);
  color: var(--ss-text-subtle);
  transition:
    color var(--ss-transition-base),
    transform var(--ss-transition-base);
}

.access-card:hover .access-arrow {
  color: var(--ss-primary);
  transform: translateX(3px);
}

/* ---- Tool cards (shared) ---- */
.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(380px, 100%), 1fr));
  gap: var(--ss-space-6);
  align-items: start;
}

.tool-card {
  display: flex;
  flex-direction: column;
  padding: var(--ss-space-6);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-xl);
  background: var(--ss-surface);
  color: var(--ss-text);
  box-shadow: var(--ss-shadow-sm);
  animation: fadeInUp 0.6s ease-out both;
  transition:
    border-color var(--ss-transition-base),
    box-shadow var(--ss-transition-base);
}

.tool-card:hover {
  border-color: var(--ss-border-strong);
  box-shadow: var(--ss-shadow-md);
}

.tool-header {
  display: flex;
  align-items: center;
  gap: var(--ss-space-3);
}

.tool-header h3 {
  margin: 0;
  font-size: var(--ss-font-size-xl);
  font-weight: var(--ss-font-weight-bold);
  color: var(--ss-text);
}

.tool-description {
  margin: var(--ss-space-2) 0 var(--ss-space-5);
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
}

.action-button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.tool-error {
  margin: 0 0 var(--ss-space-4);
  padding: var(--ss-space-3) var(--ss-space-4);
  border: 1px solid rgba(248, 113, 113, 0.4);
  border-radius: var(--ss-radius-md, var(--ss-radius-lg));
  background: rgba(248, 113, 113, 0.12);
  color: var(--ss-error);
  font-size: var(--ss-font-size-sm);
  font-weight: var(--ss-font-weight-semibold);
}

.pomodoro-complete {
  margin: var(--ss-space-4) 0 0;
  color: var(--ss-primary);
  font-size: var(--ss-font-size-sm);
  font-weight: var(--ss-font-weight-semibold);
  text-align: center;
}

.tool-output {
  margin: var(--ss-space-4) 0 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-base);
  overflow-wrap: break-word;
}

.card-content {
  flex: 1;
  overflow-y: auto;
}

.tool-card input,
.tool-card textarea {
  width: 100%;
  box-sizing: border-box;
  margin-top: var(--ss-space-3);
  padding: var(--ss-space-3) var(--ss-space-4);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-md);
  background: var(--ss-bg-elevated);
  color: var(--ss-text);
  font-family: inherit;
  font-size: var(--ss-font-size-sm);
  transition:
    border-color var(--ss-transition-fast),
    box-shadow var(--ss-transition-fast);
}

.tool-card input::placeholder,
.tool-card textarea::placeholder {
  color: var(--ss-text-subtle);
}

.tool-card input:focus,
.tool-card textarea:focus {
  outline: none;
  border-color: var(--ss-primary);
  box-shadow: var(--ss-shadow-focus);
}

.action-button {
  width: 100%;
  margin-top: var(--ss-space-4);
  padding: var(--ss-space-3) var(--ss-space-6);
  border: none;
  border-radius: var(--ss-radius-md);
  background: var(--ss-primary);
  color: var(--ss-text-on-primary);
  font-family: inherit;
  font-size: var(--ss-font-size-sm);
  font-weight: var(--ss-font-weight-semibold);
  cursor: pointer;
  transition:
    background-color var(--ss-transition-base),
    transform var(--ss-transition-base),
    box-shadow var(--ss-transition-base);
}

.action-button:hover {
  background: var(--ss-primary-hover);
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(52, 211, 153, 0.3);
}

.action-button:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
}

.stop-button {
  background: var(--ss-error);
  color: var(--ss-bg);
}

.stop-button:hover {
  background: var(--ss-error);
  box-shadow: 0 4px 16px rgba(248, 113, 113, 0.3);
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-3);
  margin-top: var(--ss-space-5);
  color: var(--ss-text-muted);
}

.loading-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 3px solid var(--ss-border-strong);
  border-left-color: var(--ss-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* ---- Music ---- */
.music-composer {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-3);
}

.music-card .music-input {
  margin-top: 0;
  margin-bottom: 0;
  min-height: 46px;
}

.music-search {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-2);
  min-height: 44px;
}

.music-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-3);
  margin-top: var(--ss-space-4);
  padding: var(--ss-space-5) var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-bg-elevated);
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
}

.music-loading p {
  margin: 0;
}

.music-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-1);
  margin-top: var(--ss-space-4);
  padding: var(--ss-space-6) var(--ss-space-4);
  border: 1px dashed var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-bg-elevated);
  text-align: center;
}

.music-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-bottom: var(--ss-space-2);
  border: 1px solid var(--ss-border);
  border-radius: 50%;
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.music-empty-title {
  margin: 0;
  color: var(--ss-text);
  font-weight: var(--ss-font-weight-bold);
}

.music-empty-text {
  max-width: 300px;
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.55;
}

.music-count {
  margin: var(--ss-space-4) 0 0;
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-semibold);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.music-list {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-2);
  width: 100%;
  max-height: 420px;
  margin-top: var(--ss-space-3);
  padding-right: var(--ss-space-1);
  overflow-y: auto;
  animation: fadeIn 0.5s ease-out;
}

.music-track {
  display: flex;
  align-items: center;
  gap: var(--ss-space-4);
  padding: var(--ss-space-3);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-bg-elevated);
  transition:
    border-color var(--ss-transition-fast),
    background-color var(--ss-transition-fast);
}

.music-track:hover {
  border-color: var(--ss-border-strong);
  background: var(--ss-surface-hover);
}

.music-image {
  flex-shrink: 0;
  width: 64px;
  height: 64px;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-surface-variant);
  object-fit: cover;
}

.track-info {
  flex: 1;
  min-width: 0;
}

.track-name {
  margin: 0 0 var(--ss-space-1);
  color: var(--ss-text);
  font-size: var(--ss-font-size-base);
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.track-artist {
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.spotify-button {
  display: inline-flex;
  align-items: center;
  gap: var(--ss-space-1);
  min-height: 34px;
  margin-top: var(--ss-space-2);
  padding: var(--ss-space-1) var(--ss-space-4);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-pill);
  background: rgba(52, 211, 153, 0.14);
  color: var(--ss-mint);
  font-size: var(--ss-font-size-sm);
  font-weight: var(--ss-font-weight-semibold);
  text-decoration: none;
  transition:
    background-color var(--ss-transition-fast),
    border-color var(--ss-transition-fast);
}

.spotify-button:hover {
  border-color: var(--ss-primary);
  background: rgba(52, 211, 153, 0.26);
}

.spotify-button:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
}

@media (max-width: 400px) {
  .music-track {
    gap: var(--ss-space-3);
  }

  .music-image {
    width: 52px;
    height: 52px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .music-list {
    animation: none;
  }

  .music-track,
  .spotify-button {
    transition: none;
  }
}

/* ---- Pomodoro ---- */
.pomodoro {
  text-align: center;
}

.pomodoro-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-2);
  margin: 0 0 var(--ss-space-4);
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  font-weight: var(--ss-font-weight-semibold);
}

.pomodoro-status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ss-text-subtle);
}

.pomodoro--running .pomodoro-status {
  color: var(--ss-mint);
}

.pomodoro--running .pomodoro-status-dot {
  background: var(--ss-primary);
  box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.18);
}

.pomodoro-session {
  padding: 2px var(--ss-space-2);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-pill);
  color: var(--ss-gold);
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-semibold);
}

.timer-circle {
  position: relative;
  width: 176px;
  height: 176px;
  margin: 0 auto var(--ss-space-5);
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 42%, rgba(52, 211, 153, 0.12), transparent 68%),
    var(--ss-bg-elevated);
  box-shadow: inset 0 0 0 1px var(--ss-border);
}

.pomodoro--running .timer-circle {
  box-shadow:
    inset 0 0 0 1px var(--ss-border-strong),
    0 0 36px rgba(52, 211, 153, 0.16);
}

.timer-circle svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.background-circle {
  fill: none;
  stroke: var(--ss-surface-variant);
  stroke-width: 9;
}

.progress-bar {
  fill: none;
  stroke: var(--ss-primary);
  stroke-width: 9;
  stroke-linecap: round;
  stroke-dasharray: 339.292;
  transition: stroke-dashoffset 1s linear;
}

.timer-readout {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: var(--ss-space-1);
}

.timer-time {
  margin: 0;
  color: var(--ss-text);
  font-size: 2.6rem;
  font-weight: var(--ss-font-weight-extrabold);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  line-height: 1;
}

.timer-percent {
  margin: 0;
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.pomodoro-controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--ss-space-3);
}

.pomodoro button {
  display: inline-flex;
  align-items: center;
  gap: var(--ss-space-2);
  min-height: 44px;
  padding: var(--ss-space-3) var(--ss-space-6);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-pill);
  background: var(--ss-surface-variant);
  color: var(--ss-text);
  font-family: inherit;
  font-weight: var(--ss-font-weight-semibold);
  cursor: pointer;
  transition:
    background-color var(--ss-transition-base),
    border-color var(--ss-transition-base),
    transform var(--ss-transition-fast);
}

.pomodoro .pomodoro-primary {
  min-width: 132px;
  justify-content: center;
  border-color: transparent;
  background: var(--ss-primary);
  color: var(--ss-text-on-primary);
}

.pomodoro .pomodoro-primary:hover {
  background: var(--ss-primary-hover);
}

.pomodoro .pomodoro-reset:hover {
  border-color: var(--ss-primary);
  background: var(--ss-surface-hover);
}

.pomodoro button:active {
  transform: scale(0.98);
}

.pomodoro button:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
}

@media (max-width: 400px) {
  .timer-circle {
    width: 152px;
    height: 152px;
  }

  .timer-time {
    font-size: 2.2rem;
  }

  .pomodoro-controls button {
    flex: 1 1 auto;
    justify-content: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .progress-bar,
  .pomodoro button {
    transition: none;
  }

  .pomodoro button:active {
    transform: none;
  }
}

/* ---- To-do ---- */
.todo-composer {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-3);
}

.todo-card .todo-input {
  margin-bottom: 0;
}

.todo-add-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-2);
  min-height: 44px;
}

.todo-count {
  margin: var(--ss-space-4) 0 0;
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-semibold);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.todo-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-1);
  margin-top: var(--ss-space-4);
  padding: var(--ss-space-6) var(--ss-space-4);
  border: 1px dashed var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-bg-elevated);
  text-align: center;
}

.todo-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-bottom: var(--ss-space-2);
  border: 1px solid var(--ss-border);
  border-radius: 50%;
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.todo-empty-title {
  margin: 0;
  color: var(--ss-text);
  font-weight: var(--ss-font-weight-bold);
}

.todo-empty-text {
  max-width: 300px;
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.55;
}

.todo-list {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-2);
  max-height: 320px;
  margin: var(--ss-space-3) 0 0;
  padding: 0 var(--ss-space-1) 0 0;
  overflow-y: auto;
  list-style: none;
}

.task-item {
  display: flex;
  align-items: center;
  gap: var(--ss-space-3);
  padding: var(--ss-space-3) var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-bg-elevated);
  transition:
    border-color var(--ss-transition-fast),
    background-color var(--ss-transition-fast);
}

.task-item:hover {
  border-color: var(--ss-border-strong);
  background: var(--ss-surface-hover);
}

.task-marker {
  display: inline-flex;
  flex: 0 0 auto;
  color: var(--ss-primary);
}

.task-text {
  flex: 1;
  min-width: 0;
  color: var(--ss-text);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.task-item .task-remove {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: var(--ss-space-1);
  min-height: 44px;
  padding: var(--ss-space-1) var(--ss-space-3);
  border: 1px solid transparent;
  border-radius: var(--ss-radius-pill);
  background: rgba(248, 113, 113, 0.12);
  color: var(--ss-error);
  font-family: inherit;
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-semibold);
  cursor: pointer;
  transition:
    background-color var(--ss-transition-fast),
    border-color var(--ss-transition-fast);
}

.task-item .task-remove:hover {
  border-color: rgba(248, 113, 113, 0.4);
  background: rgba(248, 113, 113, 0.22);
}

.task-item .task-remove:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
}

@media (prefers-reduced-motion: reduce) {
  .task-item,
  .task-item .task-remove {
    transition: none;
  }
}

/* ---- Flashcards ---- */
.flashcard-count {
  margin: 0 0 var(--ss-space-2);
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-semibold);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.flashcard-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-1);
  margin-bottom: var(--ss-space-4);
  padding: var(--ss-space-6) var(--ss-space-4);
  border: 1px dashed var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-bg-elevated);
  text-align: center;
}

.flashcard-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-bottom: var(--ss-space-2);
  border: 1px solid var(--ss-border);
  border-radius: 50%;
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.flashcard-empty-title {
  margin: 0;
  color: var(--ss-text);
  font-weight: var(--ss-font-weight-bold);
}

.flashcard-empty-text {
  max-width: 300px;
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.55;
}

.flashcard {
  margin-bottom: var(--ss-space-3);
  perspective: 1200px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.flashcard:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
  border-radius: var(--ss-radius-lg);
}

.flashcard-inner {
  position: relative;
  width: 100%;
  height: 168px;
  text-align: center;
  transition: transform 0.55s cubic-bezier(0.4, 0.1, 0.2, 1);
  transform-style: preserve-3d;
}

.flashcard-inner.revealed {
  transform: rotateY(180deg);
}

.flashcard-front,
.flashcard-back {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-2);
  padding: var(--ss-space-5) var(--ss-space-4);
  border-radius: var(--ss-radius-lg);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  overflow: hidden;
}

.flashcard-front {
  border: 1px solid var(--ss-border-strong);
  background:
    radial-gradient(circle at 50% 0%, rgba(52, 211, 153, 0.14), transparent 65%),
    var(--ss-surface-variant);
  color: var(--ss-text);
  box-shadow: var(--ss-shadow-sm);
}

.flashcard:hover .flashcard-front {
  border-color: var(--ss-primary);
}

.flashcard-back {
  border: 1px solid var(--ss-primary-strong);
  background: linear-gradient(
    135deg,
    var(--ss-primary-strong),
    var(--ss-primary)
  );
  color: var(--ss-text-on-primary);
  box-shadow: var(--ss-shadow-md);
  transform: rotateY(180deg);
}

.flashcard-face-label {
  color: var(--ss-gold);
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-bold);
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.flashcard-face-label--back {
  color: var(--ss-text-on-primary);
  opacity: 0.75;
}

.flashcard-text {
  max-width: 100%;
  max-height: 88px;
  margin: 0;
  overflow-y: auto;
  font-size: var(--ss-font-size-lg);
  font-weight: var(--ss-font-weight-semibold);
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.flashcard-hint {
  display: inline-flex;
  align-items: center;
  gap: var(--ss-space-1);
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
}

.flashcard-hint--back {
  color: var(--ss-text-on-primary);
  opacity: 0.75;
}

.flashcard-composer {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-3);
  margin-top: var(--ss-space-4);
}

.flashcard-card .flashcard-composer input {
  margin-bottom: 0;
}

.flashcard-add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-2);
  min-height: 44px;
}

@media (max-width: 400px) {
  .flashcard-inner {
    height: 148px;
  }

  .flashcard-text {
    font-size: var(--ss-font-size-base);
  }
}

@media (prefers-reduced-motion: reduce) {
  .flashcard-inner {
    transition: none;
  }
}

/* ---- Calculator ---- */
.calculator .display {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: 76px;
  margin-bottom: var(--ss-space-4);
  padding: var(--ss-space-4) var(--ss-space-5);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background:
    radial-gradient(circle at 100% 0%, rgba(52, 211, 153, 0.1), transparent 60%),
    var(--ss-bg-elevated);
  box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.35);
  color: var(--ss-mint);
  font-size: 2rem;
  font-weight: var(--ss-font-weight-bold);
  font-variant-numeric: tabular-nums;
  text-align: right;
  overflow-wrap: anywhere;
}

.calculator .display p {
  margin: 0;
  line-height: 1.15;
}

.calculator .display--empty {
  color: var(--ss-text-subtle);
}

.calculator .display--error {
  border-color: rgba(248, 113, 113, 0.45);
  color: var(--ss-error);
}

.calculator .buttons {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--ss-space-2);
}

.calculator .buttons button {
  min-height: 54px;
  padding: var(--ss-space-3) var(--ss-space-2);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-surface-variant);
  color: var(--ss-text);
  font-family: inherit;
  font-size: var(--ss-font-size-lg);
  font-weight: var(--ss-font-weight-semibold);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color var(--ss-transition-fast),
    border-color var(--ss-transition-fast),
    color var(--ss-transition-fast),
    transform var(--ss-transition-fast);
}

.calculator .buttons button:hover {
  border-color: var(--ss-border-strong);
  background: var(--ss-surface-hover);
}

.calculator .buttons button:active {
  transform: scale(0.96);
}

.calculator .buttons button:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
}

.calculator .buttons .calc-operator {
  border-color: var(--ss-border-strong);
  background: rgba(52, 211, 153, 0.14);
  color: var(--ss-primary);
  font-size: var(--ss-font-size-xl);
}

.calculator .buttons .calc-operator:hover {
  background: rgba(52, 211, 153, 0.26);
}

.calculator .buttons .calc-function {
  color: var(--ss-gold);
}

.calculator .buttons .calc-clear {
  border-color: rgba(248, 113, 113, 0.35);
  background: rgba(248, 113, 113, 0.12);
  color: var(--ss-error);
}

.calculator .buttons .calc-clear:hover {
  background: rgba(248, 113, 113, 0.22);
}

.calculator .buttons .calc-equals {
  border-color: transparent;
  background: var(--ss-primary);
  color: var(--ss-text-on-primary);
  font-size: var(--ss-font-size-xl);
  font-weight: var(--ss-font-weight-extrabold);
  box-shadow: 0 6px 18px rgba(52, 211, 153, 0.28);
}

.calculator .buttons .calc-equals:hover {
  background: var(--ss-primary-hover);
}

@media (max-width: 400px) {
  .calculator .display {
    min-height: 64px;
    font-size: 1.6rem;
  }

  .calculator .buttons button {
    min-height: 48px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .calculator .buttons button {
    transition: none;
  }

  .calculator .buttons button:active {
    transform: none;
  }
}

/* ---- AI chat ---- */
.chat-box {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-3);
  min-height: 260px;
  max-height: 480px;
  padding: var(--ss-space-4);
  overflow-y: auto;
  overflow-x: hidden;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background:
    radial-gradient(circle at 50% 0%, rgba(52, 211, 153, 0.08), transparent 60%),
    var(--ss-bg-elevated);
}

.chat-empty {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-1);
  padding: var(--ss-space-6) var(--ss-space-4);
  text-align: center;
}

.chat-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-bottom: var(--ss-space-2);
  border: 1px solid var(--ss-border);
  border-radius: 50%;
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.chat-empty-title {
  margin: 0;
  color: var(--ss-text);
  font-weight: var(--ss-font-weight-bold);
}

.chat-empty-text {
  max-width: 300px;
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.55;
}

.chat-row {
  display: flex;
  align-items: flex-end;
  gap: var(--ss-space-2);
}

.chat-row--user {
  justify-content: flex-end;
}

.chat-row--ai {
  justify-content: flex-start;
}

.chat-avatar {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 1px solid var(--ss-border-strong);
  border-radius: 50%;
  background: rgba(52, 211, 153, 0.14);
  color: var(--ss-primary);
}

.chat-message {
  max-width: 86%;
  padding: var(--ss-space-3) var(--ss-space-4);
  border-radius: var(--ss-radius-lg);
  font-size: var(--ss-font-size-sm);
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.chat-message p {
  margin: 0;
  white-space: pre-wrap;
}

.user-message {
  border-bottom-right-radius: var(--ss-radius-sm);
  background: var(--ss-primary);
  color: var(--ss-text-on-primary);
  font-weight: var(--ss-font-weight-medium);
}

.ai-message {
  border: 1px solid var(--ss-border);
  border-bottom-left-radius: var(--ss-radius-sm);
  background: var(--ss-surface-variant);
  color: var(--ss-text);
  text-align: start;
}

.chat-thinking {
  display: inline-flex;
  align-items: center;
  gap: var(--ss-space-2);
  color: var(--ss-text-muted);
}

/* Rendered markdown inside AI replies */
.ai-markdown > *:first-child {
  margin-top: 0;
}

.ai-markdown > *:last-child {
  margin-bottom: 0;
}

.ai-markdown p {
  margin: 0 0 var(--ss-space-2);
  white-space: normal;
}

.ai-markdown h1,
.ai-markdown h2,
.ai-markdown h3,
.ai-markdown h4 {
  margin: var(--ss-space-3) 0 var(--ss-space-2);
  color: var(--ss-mint);
  font-size: var(--ss-font-size-base);
  line-height: 1.35;
}

.ai-markdown ul,
.ai-markdown ol {
  margin: 0 0 var(--ss-space-2);
  padding-left: var(--ss-space-5);
}

.ai-markdown li {
  margin-bottom: var(--ss-space-1);
}

.ai-markdown a {
  color: var(--ss-primary);
  overflow-wrap: anywhere;
}

.ai-markdown code {
  padding: 1px 5px;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-sm);
  background: var(--ss-bg);
  color: var(--ss-mint);
  font-size: 0.85em;
}

.ai-markdown pre {
  max-width: 100%;
  margin: 0 0 var(--ss-space-2);
  padding: var(--ss-space-3);
  overflow-x: auto;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-bg);
}

.ai-markdown pre code {
  padding: 0;
  border: none;
  background: transparent;
  white-space: pre;
}

.ai-markdown blockquote {
  margin: 0 0 var(--ss-space-2);
  padding-left: var(--ss-space-3);
  border-left: 3px solid var(--ss-gold);
  color: var(--ss-text-muted);
}

.ai-markdown table {
  display: block;
  max-width: 100%;
  margin: 0 0 var(--ss-space-2);
  overflow-x: auto;
  border-collapse: collapse;
}

.ai-markdown th,
.ai-markdown td {
  padding: var(--ss-space-1) var(--ss-space-2);
  border: 1px solid var(--ss-border);
  text-align: left;
}

.chat-composer {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-3);
  margin-top: var(--ss-space-3);
}

.chat-ai-card .chat-input {
  margin-top: 0;
  margin-bottom: 0;
  min-height: 46px;
}

.chat-send {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-2);
  min-height: 44px;
}

@media (max-width: 400px) {
  .chat-message {
    max-width: 92%;
  }

  .chat-box {
    padding: var(--ss-space-3);
  }
}

/* ---- Weather ---- */
.input-suggestions-container {
  position: relative;
}

.suggestions-list {
  position: absolute;
  top: calc(100% + var(--ss-space-1));
  left: 0;
  z-index: 10;
  width: 100%;
  max-height: 180px;
  margin: 0;
  padding: var(--ss-space-1);
  overflow-y: auto;
  list-style: none;
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-md);
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-md);
}

.suggestion-option {
  display: block;
  width: 100%;
  min-height: 44px;
  padding: var(--ss-space-3);
  border: none;
  background: transparent;
  color: inherit;
  font-family: inherit;
  font-size: inherit;
  text-align: left;
  cursor: pointer;
}

.suggestion-option:focus-visible {
  outline: none;
  box-shadow: inset var(--ss-shadow-focus);
}

.suggestions-list li {
  padding: 0;
  border-radius: var(--ss-radius-sm);
  color: var(--ss-text);
  cursor: pointer;
}

.suggestions-list li:hover {
  background: rgba(52, 211, 153, 0.14);
  color: var(--ss-mint);
}

.weather-composer {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-3);
}

.weather-card .input-suggestions-container input {
  margin-top: 0;
  margin-bottom: 0;
  min-height: 46px;
}

.weather-check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-2);
  min-height: 44px;
}

.weather-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-3);
  margin-top: var(--ss-space-4);
  padding: var(--ss-space-5) var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-bg-elevated);
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
}

.weather-loading p {
  margin: 0;
}

.weather-info {
  display: flex;
  align-items: center;
  gap: var(--ss-space-5);
  margin-top: var(--ss-space-4);
  padding: var(--ss-space-5);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background:
    radial-gradient(circle at 0% 0%, rgba(214, 178, 94, 0.14), transparent 55%),
    var(--ss-bg-elevated);
  animation: fadeIn 0.5s ease-in-out;
}

.weather-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 76px;
  height: 76px;
  border: 1px solid rgba(214, 178, 94, 0.4);
  border-radius: 50%;
  background: rgba(214, 178, 94, 0.12);
}

.weather-icon svg {
  fill: var(--ss-gold);
}

.weather-city {
  margin: 0;
  font-size: var(--ss-font-size-lg);
  font-weight: var(--ss-font-weight-semibold);
  color: var(--ss-text);
}

.weather-temp {
  margin: var(--ss-space-1) 0;
  font-size: var(--ss-font-size-4xl);
  font-weight: var(--ss-font-weight-extrabold);
  line-height: var(--ss-line-height-tight);
  color: var(--ss-text);
}

.weather-condition {
  margin: 0;
  color: var(--ss-text-muted);
  font-style: italic;
}

/* ---- Notes ---- */
.notes-composer {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-3);
}

.notes-card .notes-textarea {
  min-height: 104px;
  margin-bottom: 0;
  line-height: 1.6;
  resize: vertical;
}

.notes-save {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-2);
  min-height: 44px;
}

.notes-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-1);
  margin-top: var(--ss-space-4);
  padding: var(--ss-space-6) var(--ss-space-4);
  border: 1px dashed var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-bg-elevated);
  text-align: center;
}

.notes-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-bottom: var(--ss-space-2);
  border: 1px solid var(--ss-border);
  border-radius: 50%;
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.notes-empty-title {
  margin: 0;
  color: var(--ss-text);
  font-weight: var(--ss-font-weight-bold);
}

.notes-empty-text {
  max-width: 300px;
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.55;
}

.saved-notes {
  margin-top: var(--ss-space-5);
}

.saved-notes-heading {
  display: flex;
  align-items: center;
  gap: var(--ss-space-2);
  margin: 0 0 var(--ss-space-3);
  color: var(--ss-text);
  font-size: var(--ss-font-size-base);
}

.saved-notes-count {
  padding: 1px var(--ss-space-2);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-pill);
  background: rgba(52, 211, 153, 0.12);
  color: var(--ss-mint);
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-bold);
}

.notes-list {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-2);
  max-height: 340px;
  padding-right: var(--ss-space-1);
  overflow-y: auto;
}

.note-item {
  display: flex;
  align-items: flex-start;
  gap: var(--ss-space-3);
  padding: var(--ss-space-3) var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-bg-elevated);
  transition:
    border-color var(--ss-transition-fast),
    background-color var(--ss-transition-fast);
}

.note-item:hover {
  border-color: var(--ss-border-strong);
  background: var(--ss-surface-hover);
}

.note-accent {
  flex: 0 0 auto;
  width: 3px;
  align-self: stretch;
  border-radius: var(--ss-radius-pill);
  background: linear-gradient(var(--ss-primary), var(--ss-gold));
}

.note-text {
  flex: 1;
  min-width: 0;
  margin: 0;
  color: var(--ss-text);
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.delete-note-button {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: var(--ss-space-1);
  min-height: 44px;
  padding: var(--ss-space-1) var(--ss-space-3);
  border: 1px solid transparent;
  border-radius: var(--ss-radius-pill);
  background: rgba(248, 113, 113, 0.12);
  color: var(--ss-error);
  font-family: inherit;
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-semibold);
  cursor: pointer;
  transition:
    background-color var(--ss-transition-fast),
    border-color var(--ss-transition-fast);
}

.delete-note-button:hover {
  border-color: rgba(248, 113, 113, 0.4);
  background: rgba(248, 113, 113, 0.22);
}

.delete-note-button:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
}

@media (prefers-reduced-motion: reduce) {
  .note-item,
  .delete-note-button {
    transition: none;
  }
}

/* ---- Study tips & motivation ---- */
.tip-panel {
  display: flex;
  align-items: flex-start;
  gap: var(--ss-space-3);
  margin-bottom: var(--ss-space-4);
  padding: var(--ss-space-4);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background:
    radial-gradient(circle at 0% 0%, rgba(214, 178, 94, 0.12), transparent 55%),
    var(--ss-bg-elevated);
}

.tip-panel-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid rgba(214, 178, 94, 0.4);
  border-radius: 50%;
  background: rgba(214, 178, 94, 0.12);
  color: var(--ss-gold);
}

.tip-text {
  margin: 0;
  padding-top: var(--ss-space-2);
  color: var(--ss-text);
  font-size: var(--ss-font-size-base);
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.tip-empty {
  margin-bottom: var(--ss-space-4);
  padding: var(--ss-space-5) var(--ss-space-4);
  border: 1px dashed var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-bg-elevated);
  text-align: center;
}

.tip-empty-text {
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.55;
}

.tip-button,
.motivation-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-2);
  min-height: 44px;
}

.motivation-panel {
  position: relative;
  margin: 0 0 var(--ss-space-4);
  padding: var(--ss-space-6) var(--ss-space-5) var(--ss-space-5);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background:
    radial-gradient(circle at 50% 0%, rgba(52, 211, 153, 0.16), transparent 65%),
    var(--ss-bg-elevated);
  text-align: center;
}

.motivation-quote-mark {
  display: block;
  height: 28px;
  color: var(--ss-gold);
  font-size: 3rem;
  font-weight: var(--ss-font-weight-extrabold);
  line-height: 0.7;
}

.motivation-text {
  margin: 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-xl);
  font-weight: var(--ss-font-weight-semibold);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

@media (max-width: 400px) {
  .motivation-text {
    font-size: var(--ss-font-size-lg);
  }

  .tip-panel {
    padding: var(--ss-space-3);
  }
}

/* ---- Time tracker ---- */
.tracker-idle {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-3);
  padding: var(--ss-space-5) var(--ss-space-4);
  border: 1px dashed var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-bg-elevated);
  text-align: center;
}

.tracker-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border: 1px solid var(--ss-border);
  border-radius: 50%;
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.tracker-idle-text {
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
}

.tracker-running {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-3);
  padding: var(--ss-space-5) var(--ss-space-4);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background:
    radial-gradient(circle at 50% 0%, rgba(52, 211, 153, 0.14), transparent 65%),
    var(--ss-bg-elevated);
  text-align: center;
}

.tracker-status {
  display: inline-flex;
  align-items: center;
  gap: var(--ss-space-2);
  margin: 0;
  color: var(--ss-mint);
  font-size: var(--ss-font-size-sm);
  font-weight: var(--ss-font-weight-semibold);
}

.tracker-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ss-primary);
  box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.18);
}

.tracker-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-2);
  min-height: 44px;
  width: 100%;
}

.tracked-time {
  margin: 0;
  color: var(--ss-mint);
  font-size: var(--ss-font-size-4xl);
  font-weight: var(--ss-font-weight-extrabold);
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.total-time {
  margin-top: var(--ss-space-5);
  padding-top: var(--ss-space-4);
  border-top: 1px solid var(--ss-border);
  color: var(--ss-text-muted);
}

.total-time p {
  margin: 0;
}

/* ---- Bookmarks ---- */
.bookmark-input {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-3);
}

.bookmarks-card .bookmark-input input {
  margin-top: 0;
  margin-bottom: 0;
}

.bookmark-add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-2);
  min-height: 44px;
}

.bookmarks-count {
  margin: var(--ss-space-4) 0 0;
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-semibold);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.bookmarks-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-1);
  margin-top: var(--ss-space-4);
  padding: var(--ss-space-6) var(--ss-space-4);
  border: 1px dashed var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-bg-elevated);
  text-align: center;
}

.bookmarks-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  margin-bottom: var(--ss-space-2);
  border: 1px solid var(--ss-border);
  border-radius: 50%;
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.bookmarks-empty-title {
  margin: 0;
  color: var(--ss-text);
  font-weight: var(--ss-font-weight-bold);
}

.bookmarks-empty-text {
  max-width: 300px;
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.55;
}

.bookmarks-list {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-2);
  max-height: 300px;
  margin: var(--ss-space-3) 0 0;
  padding: 0 var(--ss-space-1) 0 0;
  overflow-y: auto;
  list-style: none;
}

.bookmark-item {
  display: flex;
  align-items: center;
  gap: var(--ss-space-2);
  padding: var(--ss-space-2) var(--ss-space-2) var(--ss-space-2) var(--ss-space-3);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-bg-elevated);
  transition:
    border-color var(--ss-transition-fast),
    background-color var(--ss-transition-fast);
}

.bookmark-item:hover {
  border-color: var(--ss-border-strong);
  background: var(--ss-surface-hover);
}

.bookmark-link {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--ss-space-3);
  min-width: 0;
  min-height: 44px;
  border-radius: var(--ss-radius-sm);
  color: var(--ss-text);
  text-decoration: none;
}

.bookmark-link:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
}

.bookmark-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: rgba(52, 211, 153, 0.12);
  color: var(--ss-primary);
}

.bookmark-meta {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.bookmark-name {
  font-weight: var(--ss-font-weight-semibold);
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.bookmark-link:hover .bookmark-name {
  color: var(--ss-mint);
}

.bookmark-url {
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bookmark-open {
  flex: 0 0 auto;
  color: var(--ss-text-subtle);
}

.bookmark-item .delete-btn {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid transparent;
  border-radius: var(--ss-radius-pill);
  background: rgba(248, 113, 113, 0.12);
  color: var(--ss-error);
  cursor: pointer;
  transition:
    background-color var(--ss-transition-fast),
    border-color var(--ss-transition-fast);
}

.bookmark-item .delete-btn:hover {
  border-color: rgba(248, 113, 113, 0.4);
  background: rgba(248, 113, 113, 0.22);
}

.bookmark-item .delete-btn:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
}

@media (prefers-reduced-motion: reduce) {
  .bookmark-item,
  .bookmark-item .delete-btn {
    transition: none;
  }
}

/* ---- Responsive ---- */
@media (max-width: 960px) {
  .hero-section,
  .quick-access-section,
  .tools-section {
    padding-inline: var(--ss-space-6);
  }

  .quick-access-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 600px) {
  .hero-section {
    padding: var(--ss-space-8) var(--ss-space-4) var(--ss-space-6);
  }

  .quick-access-section,
  .tools-section {
    padding: var(--ss-space-5) var(--ss-space-4) var(--ss-space-6);
  }

  .tools-section {
    padding-bottom: var(--ss-space-12);
  }

  .quick-access-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--ss-space-3);
  }

  .access-card {
    padding: var(--ss-space-4);
  }

  .access-icon {
    width: 48px;
    height: 48px;
  }

  .tools-grid {
    grid-template-columns: 1fr;
    gap: var(--ss-space-4);
  }

  .tool-card {
    padding: var(--ss-space-5);
  }

  .hero-description {
    font-size: var(--ss-font-size-base);
  }
}

@media (max-width: 400px) {
  .quick-access-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tool-card,
  .loading-spinner,
  .weather-info {
    animation: none;
  }

  .access-card,
  .access-arrow,
  .action-button,
  .calculator .buttons button,
  .flashcard-inner,
  .progress-bar {
    transition: none;
  }

  .access-card:hover,
  .action-button:hover,
  .calculator .buttons button:hover {
    transform: none;
  }
}
</style>
