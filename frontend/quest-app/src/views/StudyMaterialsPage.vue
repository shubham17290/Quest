<template>
  <div class="study-materials-page">
    <v-container class="materials-container">
      <header class="page-header">
        <p class="page-eyebrow">Library</p>
        <h1 class="page-title">Study Materials</h1>
        <p class="page-subtitle">
          Organize and manage all your study materials in one place.
        </p>
      </header>

      <section class="toolbar" aria-label="Search and filter materials">
        <v-row align="center" class="toolbar-row">
          <v-col cols="12" md="6">
            <v-text-field
              v-model="searchQuery"
              label="Search materials..."
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="comfortable"
              clearable
              hide-details
              class="toolbar-field"
            />
          </v-col>
          <v-col cols="12" sm="7" md="4">
            <v-select
              v-model="selectedCategory"
              :items="categories"
              label="Filter by Category"
              variant="outlined"
              density="comfortable"
              hide-details
              class="toolbar-field"
            />
          </v-col>
          <v-col cols="12" sm="5" md="2">
            <v-btn
              color="primary"
              block
              size="large"
              class="add-button"
              @click="openCreateDialog"
              prepend-icon="mdi-plus"
            >
              Add New
            </v-btn>
          </v-col>
        </v-row>
      </section>

      <div v-if="loading" class="state-panel" role="status">
        <v-progress-circular indeterminate color="primary" size="56" />
        <p class="state-text">Loading your materials…</p>
      </div>

      <template v-else>
        <p class="results-count" aria-live="polite">
          {{ filteredMaterials.length }}
          {{ filteredMaterials.length === 1 ? "material" : "materials" }}
          <template v-if="selectedCategory !== 'All'">
            in {{ selectedCategory }}
          </template>
        </p>

        <v-row v-if="filteredMaterials.length > 0">
          <v-col
            v-for="material in filteredMaterials"
            :key="material._id"
            cols="12"
            sm="6"
            lg="4"
          >
            <v-card class="material-card" elevation="0">
              <v-card-title class="material-title">
                <span class="material-icon">
                  <v-icon :color="getCategoryColor(material.category)">
                    mdi-book-open-variant
                  </v-icon>
                </span>
                <span class="material-title-text">{{ material.title }}</span>
              </v-card-title>
              <v-card-subtitle class="material-meta">
                <v-chip
                  size="small"
                  variant="tonal"
                  :color="getCategoryColor(material.category)"
                >
                  {{ material.category }}
                </v-chip>
              </v-card-subtitle>
              <v-card-text class="material-body">
                <p class="material-description">{{ material.description }}</p>
                <div v-if="material.tags && material.tags.length" class="tags-container">
                  <v-chip
                    v-for="tag in material.tags"
                    :key="tag"
                    size="x-small"
                    class="tag-chip"
                    variant="outlined"
                  >
                    {{ tag }}
                  </v-chip>
                </div>
                <p class="material-updated">
                  Updated {{ formatDate(material.updatedAt) }}
                </p>
              </v-card-text>
              <v-card-actions class="material-actions">
                <v-btn
                  size="small"
                  color="primary"
                  variant="text"
                  @click="viewMaterial(material)"
                >
                  View
                </v-btn>
                <v-btn
                  size="small"
                  color="secondary"
                  variant="text"
                  @click="editMaterial(material)"
                >
                  Edit
                </v-btn>
                <v-spacer />
                <v-btn
                  size="small"
                  color="error"
                  variant="text"
                  @click="confirmDelete(material)"
                >
                  Delete
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>

        <div v-else class="state-panel">
          <span class="state-icon">
            <v-icon size="36">mdi-folder-open-outline</v-icon>
          </span>
          <p class="state-title">No materials found</p>
          <p class="state-text">
            <template v-if="searchQuery || selectedCategory !== 'All'">
              Nothing matches your current search or filter. Try a different
              search term or category.
            </template>
            <template v-else>
              Start by adding your first study material!
            </template>
          </p>
        </div>
      </template>
    </v-container>

    <v-dialog v-model="createDialog" max-width="800px" persistent>
      <v-card class="dialog-card">
        <v-card-title class="dialog-title">
          {{ editMode ? "Edit" : "Add New" }} Study Material
        </v-card-title>
        <v-card-text class="dialog-body">
          <v-form ref="materialForm">
            <v-text-field
              v-model="formData.title"
              label="Title *"
              variant="outlined"
              :rules="[rules.required]"
            />
            <v-textarea
              v-model="formData.description"
              label="Description"
              variant="outlined"
              rows="3"
            />
            <v-select
              v-model="formData.category"
              :items="categories.filter((c) => c !== 'All')"
              label="Category *"
              variant="outlined"
              :rules="[rules.required]"
            />
            <v-textarea
              v-model="formData.content"
              label="Content"
              variant="outlined"
              rows="8"
              placeholder="Add your study notes, key points, or explanations here..."
            />
            <v-text-field
              v-model="formData.fileUrl"
              label="File URL (optional)"
              variant="outlined"
              placeholder="https://example.com/file.pdf"
            />
            <v-combobox
              v-model="formData.tags"
              label="Tags"
              variant="outlined"
              multiple
              chips
              closable-chips
            />
          </v-form>
        </v-card-text>
        <v-card-actions class="dialog-actions">
          <v-spacer />
          <v-btn color="grey" variant="text" @click="closeDialog">
            Cancel
          </v-btn>
          <v-btn color="primary" variant="elevated" @click="saveMaterial">
            {{ editMode ? "Update" : "Create" }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="viewDialog" max-width="900px">
      <v-card v-if="selectedMaterial" class="dialog-card">
        <v-card-title class="dialog-title material-title">
          <span class="material-icon">
            <v-icon :color="getCategoryColor(selectedMaterial.category)">
              mdi-book-open-variant
            </v-icon>
          </span>
          <span class="material-title-text">{{ selectedMaterial.title }}</span>
        </v-card-title>
        <v-card-subtitle class="material-meta">
          <v-chip
            size="small"
            variant="tonal"
            :color="getCategoryColor(selectedMaterial.category)"
          >
            {{ selectedMaterial.category }}
          </v-chip>
        </v-card-subtitle>
        <v-card-text class="dialog-body">
          <p class="view-description">
            <strong>Description:</strong> {{ selectedMaterial.description }}
          </p>
          <v-divider class="dialog-divider" />
          <div class="content-viewer">
            <pre>{{ selectedMaterial.content }}</pre>
          </div>
          <v-divider class="dialog-divider" />
          <div v-if="selectedMaterial.fileUrl" class="view-file">
            <strong>Attached File:</strong>
            <v-btn
              :href="selectedMaterial.fileUrl"
              target="_blank"
              rel="noopener noreferrer"
              color="primary"
              variant="text"
              size="small"
            >
              Open File
            </v-btn>
          </div>
          <div class="tags-container">
            <v-chip
              v-for="tag in selectedMaterial.tags"
              :key="tag"
              size="small"
              variant="outlined"
              class="tag-chip"
            >
              {{ tag }}
            </v-chip>
          </div>
        </v-card-text>
        <v-card-actions class="dialog-actions">
          <v-spacer />
          <v-btn color="primary" variant="text" @click="viewDialog = false">
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="deleteDialog" max-width="400px">
      <v-card class="dialog-card">
        <v-card-title class="dialog-title">Confirm Delete</v-card-title>
        <v-card-text class="dialog-body">
          Are you sure you want to delete this material? This action cannot be
          undone.
        </v-card-text>
        <v-card-actions class="dialog-actions">
          <v-spacer />
          <v-btn color="grey" variant="text" @click="deleteDialog = false">
            Cancel
          </v-btn>
          <v-btn color="error" variant="elevated" @click="deleteMaterial">
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" :color="snackbarColor" timeout="3000">
      {{ snackbarText }}
    </v-snackbar>
  </div>
</template>

<script>
import api from "../api";
import { mapState } from "vuex";

export default {
  name: "StudyMaterialsPage",
  data() {
    return {
      materials: [],
      loading: false,
      searchQuery: "",
      selectedCategory: "All",
      categories: [
        "All",
        "Mathematics",
        "Science",
        "Programming",
        "Languages",
        "History",
        "General",
      ],
      createDialog: false,
      viewDialog: false,
      deleteDialog: false,
      editMode: false,
      selectedMaterial: null,
      formData: {
        title: "",
        description: "",
        category: "General",
        content: "",
        fileUrl: "",
        tags: [],
      },
      rules: {
        required: (value) => !!value || "Required.",
      },
      snackbar: false,
      snackbarText: "",
      snackbarColor: "success",
    };
  },
  computed: {
    ...mapState(["token"]),
    filteredMaterials() {
      let filtered = this.materials;

      if (this.selectedCategory !== "All") {
        filtered = filtered.filter((m) => m.category === this.selectedCategory);
      }

      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(
          (m) =>
            m.title.toLowerCase().includes(query) ||
            m.description.toLowerCase().includes(query) ||
            m.tags.some((tag) => tag.toLowerCase().includes(query)),
        );
      }

      return filtered;
    },
  },
  created() {
    this.fetchMaterials();
  },
  methods: {
    async fetchMaterials() {
      this.loading = true;
      try {
        const response = await api.get("/study-materials", {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        if (response.data.success) {
          this.materials = response.data.materials;
        }
      } catch (error) {
        this.showSnackbar("Error fetching materials", "error");
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    openCreateDialog() {
      this.editMode = false;
      this.formData = {
        title: "",
        description: "",
        category: "General",
        content: "",
        fileUrl: "",
        tags: [],
      };
      this.createDialog = true;
    },
    closeDialog() {
      this.createDialog = false;
      this.editMode = false;
    },
    async saveMaterial() {
      const { valid } = await this.$refs.materialForm.validate();
      if (!valid) return;

      try {
        if (this.editMode) {
          await api.put(
            `/study-materials/${this.selectedMaterial._id}`,
            this.formData,
            { headers: { Authorization: `Bearer ${this.token}` } },
          );
          this.showSnackbar("Material updated successfully", "success");
        } else {
          await api.post("/study-materials", this.formData, {
            headers: { Authorization: `Bearer ${this.token}` },
          });
          this.showSnackbar("Material created successfully", "success");
        }
        this.closeDialog();
        this.fetchMaterials();
      } catch (error) {
        this.showSnackbar("Error saving material", "error");
        console.error(error);
      }
    },
    viewMaterial(material) {
      this.selectedMaterial = material;
      this.viewDialog = true;
    },
    editMaterial(material) {
      this.editMode = true;
      this.selectedMaterial = material;
      this.formData = { ...material };
      this.createDialog = true;
    },
    confirmDelete(material) {
      this.selectedMaterial = material;
      this.deleteDialog = true;
    },
    async deleteMaterial() {
      try {
        await api.delete(`/study-materials/${this.selectedMaterial._id}`, {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        this.showSnackbar("Material deleted successfully", "success");
        this.deleteDialog = false;
        this.fetchMaterials();
      } catch (error) {
        this.showSnackbar("Error deleting material", "error");
        console.error(error);
      }
    },
    getCategoryColor(category) {
      const colors = {
        Mathematics: "purple",
        Science: "blue",
        Programming: "green",
        Languages: "orange",
        History: "brown",
        General: "grey",
      };
      return colors[category] || "grey";
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString();
    },
    showSnackbar(text, color) {
      this.snackbarText = text;
      this.snackbarColor = color;
      this.snackbar = true;
    },
  },
};
</script>

<style scoped>
.study-materials-page {
  min-height: 100vh;
  width: 100%;
  padding: var(--ss-space-10) var(--ss-space-4) var(--ss-space-16);
  background:
    radial-gradient(720px 360px at 12% -80px, rgba(52, 211, 153, 0.14), transparent 65%),
    radial-gradient(640px 320px at 92% 0, rgba(214, 178, 94, 0.08), transparent 60%),
    var(--ss-bg);
  color: var(--ss-text);
}

.materials-container {
  max-width: var(--ss-container-max);
  padding: 0;
}

.page-header {
  margin-bottom: var(--ss-space-8);
}

.page-eyebrow {
  margin: 0 0 var(--ss-space-2);
  color: var(--ss-gold);
  font-size: var(--ss-font-size-xs);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.page-title {
  margin: 0 0 var(--ss-space-2);
  color: var(--ss-text);
  font-size: var(--ss-font-size-3xl);
  font-weight: 800;
  line-height: 1.15;
}

.page-subtitle {
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-base);
}

.toolbar {
  margin-bottom: var(--ss-space-6);
  padding: var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-sm);
}

.toolbar-row {
  row-gap: var(--ss-space-3);
}

.add-button {
  min-height: 48px;
  font-weight: 700;
}

.results-count {
  margin: 0 0 var(--ss-space-4);
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-sm);
}

.material-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg) !important;
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-sm);
  transition:
    transform var(--ss-transition-base),
    border-color var(--ss-transition-base),
    box-shadow var(--ss-transition-base);
}

.material-card:hover {
  transform: translateY(-4px);
  border-color: var(--ss-border-strong);
  box-shadow: var(--ss-shadow-md);
}

.material-title {
  display: flex;
  align-items: center;
  gap: var(--ss-space-3);
  padding: var(--ss-space-5) var(--ss-space-5) var(--ss-space-2);
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 700;
  line-height: 1.35;
  white-space: normal;
}

.material-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-surface-variant);
}

.material-title-text {
  overflow-wrap: anywhere;
}

.material-meta {
  padding: 0 var(--ss-space-5);
  opacity: 1;
}

.material-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: var(--ss-space-3) var(--ss-space-5) var(--ss-space-2);
}

.material-description {
  display: -webkit-box;
  min-height: 3.9em;
  margin: 0;
  overflow: hidden;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.6;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ss-space-1);
  margin-top: var(--ss-space-3);
}

.tag-chip {
  border-color: var(--ss-border-strong);
  color: var(--ss-mint);
}

.material-updated {
  margin: auto 0 0;
  padding-top: var(--ss-space-3);
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
}

.material-actions {
  padding: var(--ss-space-2) var(--ss-space-3) var(--ss-space-3);
  border-top: 1px solid var(--ss-border);
}

.state-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-3);
  padding: var(--ss-space-12) var(--ss-space-6);
  border: 1px dashed var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-surface);
  text-align: center;
}

.state-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border: 1px solid var(--ss-border);
  border-radius: 50%;
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.state-title {
  margin: 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 700;
}

.state-text {
  max-width: 440px;
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.6;
}

.dialog-card {
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg) !important;
  background: var(--ss-bg-elevated);
  color: var(--ss-text);
}

.dialog-title {
  padding: var(--ss-space-6) var(--ss-space-6) var(--ss-space-2);
  color: var(--ss-text);
  font-size: var(--ss-font-size-xl);
  font-weight: 700;
  white-space: normal;
}

.dialog-body {
  padding: var(--ss-space-4) var(--ss-space-6);
  color: var(--ss-text-muted);
}

.dialog-actions {
  padding: var(--ss-space-3) var(--ss-space-4) var(--ss-space-4);
}

.dialog-divider {
  margin: var(--ss-space-4) 0;
  border-color: var(--ss-border);
  opacity: 1;
}

.view-description,
.view-file {
  margin: 0;
  color: var(--ss-text-muted);
  line-height: 1.6;
}

.content-viewer {
  max-height: 400px;
  padding: var(--ss-space-4);
  overflow-y: auto;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-bg);
  color: var(--ss-text);
}

.content-viewer pre {
  margin: 0;
  font-family: inherit;
  line-height: 1.65;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

@media (max-width: 599px) {
  .study-materials-page {
    padding: var(--ss-space-6) var(--ss-space-3) var(--ss-space-12);
  }

  .page-title {
    font-size: var(--ss-font-size-2xl);
  }

  .toolbar {
    padding: var(--ss-space-3);
  }

  .material-description {
    min-height: 0;
  }

  .dialog-title,
  .dialog-body {
    padding-right: var(--ss-space-4);
    padding-left: var(--ss-space-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .material-card {
    transition: none;
  }

  .material-card:hover {
    transform: none;
  }
}
</style>
