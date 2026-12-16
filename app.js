const STORAGE_KEY = "mona-salva-la-navidad-progress-v1";
const LANGUAGE_KEY = "mona-salva-la-navidad-language-v1";
const locales = window.monaLocales;
const languageNames = { en: "English", es: "Español", pt: "Português" };
const tasks = [
  { id: "requests", needs: [] },
  { id: "branch", needs: ["requests"] },
  { id: "materials", needs: ["requests"] },
  { id: "review", needs: ["branch", "materials"] },
  { id: "merge", needs: ["review"] },
];
const initialTaskOrder = ["branch", "materials", "review", "requests", "merge"];
const validBranchChanges = ["garlands", "star-lights", "duplicate-garlands"];
const validDeliveryRows = ["cards", "garlands", "ribbons", "tags"];
const repositoryViews = {
  code: document.querySelector("#repo-code-view"),
  issues: document.querySelector("#repo-issues-view"),
  pulls: document.querySelector("#repo-pulls-view"),
  actions: document.querySelector("#repo-actions-view"),
};
const repositoryTabs = [...document.querySelectorAll(".repo-tab")];
const stages = [
  {
    introIcon: "⌘",
    introArt: "assets/mona/mona-tasks.png",
    activeArt: "assets/mona/mona-tasks.png",
    introAltKey: "stage_1_intro_alt",
  },
  {
    introIcon: "⑂",
    introArt: "assets/mona/mona-branchs.png",
    activeArt: "assets/mona/mona-branchs.png",
    introAltKey: "stage_2_intro_alt",
  },
  {
    introIcon: "✓",
    introArt: "assets/mona/mona-tests.png",
    introAltKey: "stage_3_intro_alt",
    successArt: "assets/mona/mona-correct.png",
  },
];
const endStateKeys = {
  task_error: ["task_error_title", "task_error_copy"],
  task_success: ["task_success_title", "task_success_copy"],
  branch_success: ["branch_success_title", "branch_success_copy"],
  branch_error: ["branch_error_title", "branch_error_copy"],
  test_success: ["test_success_title", "test_success_copy"],
  test_error: ["test_error_title", "test_error_copy"],
  merged_success: ["merged_success_title", "merged_success_copy"],
};

const enterGame = document.querySelector("#enter-game");
const languageSelect = document.querySelector("#language-select");
const languageStatus = document.querySelector("#language-status");
const startButton = document.querySelector("#start-challenge");
const retryButton = document.querySelector("#retry-challenge");
const nextButton = document.querySelector("#next-challenge");
const nextLabel = document.querySelector("#next-label");
const resetButton = document.querySelector("#reset-progress");
const intro = document.querySelector("#challenge-intro");
const introIcon = document.querySelector(".intro-icon");
const introTitle = document.querySelector("#intro-title");
const introCopy = document.querySelector("#intro-copy");
const challengeEyebrow = document.querySelector("#challenge-eyebrow");
const challengeTitle = document.querySelector("#challenge-title");
const gamePanel = document.querySelector("#game-panel");
const branchPanel = document.querySelector("#branch-panel");
const testsPanel = document.querySelector("#tests-panel");
const endPanel = document.querySelector("#end-panel");
const introStageArt = document.querySelector("#intro-stage-art");
const taskStageArt = document.querySelector("#task-stage-art");
const branchStageArt = document.querySelector("#branch-panel .stage-art");
const feedbackArt = document.querySelector("#feedback-art");
const taskOrderList = document.querySelector("#task-order-list");
const taskOrderStatus = document.querySelector("#game-message");
const checkTaskOrderButton = document.querySelector("#check-task-order");
const resetTaskOrderButton = document.querySelector("#reset-task-order");
const branchMessage = document.querySelector("#branch-message");
const deliveryMessage = document.querySelector("#delivery-message");
const stepLabel = document.querySelector("#step-label");
const endTitle = document.querySelector("#end-title");
const endCopy = document.querySelector("#end-copy");
const endIcon = document.querySelector("#end-icon");
const progressTree = document.querySelector("#progress-tree");
const progressLabel = document.querySelector("#tree-progress-label");
const achievementDots = document.querySelector("#achievement-dots").children;
const endDetail = document.querySelector("#end-detail");
const openPostcardButton = document.querySelector("#open-postcard");
const postcardDialog = document.querySelector("#postcard-dialog");
const closePostcardButton = document.querySelector("#close-postcard");
const postcardPanel = document.querySelector("#postcard-panel");
const postcardBase = document.querySelector(".postcard-base");
const storageStatus = document.querySelector("#storage-status");
const captionText = document.querySelector("#caption-text");
const shareOnX = document.querySelector("#share-on-x");
const downloadPostcard = document.querySelector("#download-postcard");
const downloadLabel = document.querySelector("#download-label");
const downloadStatus = document.querySelector("#download-status");
const descriptionMeta = document.querySelector('meta[name="description"]');
const issuesCount = document.querySelector("#issues-count");
const pullsCount = document.querySelector("#pulls-count");
const pullRequestEmpty = document.querySelector("#pull-request-empty");
const pullRequestReview = document.querySelector("#pull-request-review");
const prReadyBanner = document.querySelector("#pr-ready-banner");
const mergeStatus = document.querySelector("#merge-status");
const mergeButton = document.querySelector("#merge-pull-request");
const openPostcardFromPrButton = document.querySelector("#open-postcard-from-pr");

let currentLanguage = "en";
let activeStage = 0;
let completedTasks = [];
let taskOrder = [...initialTaskOrder];
let branchSelections = [];
let selectedDelivery = null;
const completedStages = new Set();
let challengeStarted = false;
let currentEndState = null;
let pullRequestMerged = false;
let taskOrderStatusState = null;
let branchStatusState = null;
let deliveryStatusState = null;
let draggedTaskId = null;
let storageAvailable = true;
let storageStatusKey = "storage_idle";
let languageStatusKey = null;
let downloadState = "preparing";
let postcardDownloadUrl = null;
let postcardRenderVersion = 0;
let postcardScrollY = 0;
let bodyStyleBeforePostcard = null;
let postcardFocusReturn = null;
let renderedReaction = null;
let reactionAnimationToken = 0;
const postcardArtworkUrls = new Set();

function tr(key, values = {}) {
  const template = locales[currentLanguage]?.[key] ?? locales.en[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ""));
}

function restoreLanguagePreference() {
  try {
    const savedLanguage = window.localStorage.getItem(LANGUAGE_KEY);
    if (Object.hasOwn(locales, savedLanguage)) {
      currentLanguage = savedLanguage;
      languageStatusKey = "language_restored";
    }
  } catch {
    languageStatusKey = "language_storage_error";
  }
}

function updateLanguageStatus() {
  languageStatus.textContent = languageStatusKey
    ? tr(languageStatusKey, { language: languageNames[currentLanguage] })
    : "";
}

function setLanguage(language) {
  if (!Object.hasOwn(locales, language)) return;
  currentLanguage = language;
  applyTranslations();
  try {
    window.localStorage.setItem(LANGUAGE_KEY, currentLanguage);
    languageStatusKey = "language_changed";
  } catch {
    languageStatusKey = "language_storage_error";
  }
  updateLanguageStatus();
}

function applyTranslations() {
  document.documentElement.lang = currentLanguage;
  document.title = tr("meta_title");
  descriptionMeta.content = tr("meta_description");
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = tr(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-html]").forEach((element) => {
    element.innerHTML = tr(element.dataset.i18nHtml);
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
    element.alt = tr(element.dataset.i18nAlt);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    element.setAttribute("aria-label", tr(element.dataset.i18nAria, { count: completedStages.size }));
  });
  languageSelect.value = currentLanguage;
  captionText.value = tr("caption");
  shareOnX.href = `https://twitter.com/intent/tweet?${new URLSearchParams({ text: captionText.value })}`;
  downloadPostcard.download = tr("download_filename");
  updateStageHeading();
  updateTree();
  setStorageStatus(storageStatusKey, storageStatus.classList.contains("is-error"));
  updateDownloadStatus();
  updateRepositoryProgress();
  updatePullRequest();
  if (currentEndState) {
    renderEndState(currentEndState, false);
  } else if (challengeStarted && activeStage === 0) {
    const focusedTaskId = taskOrderList.contains(document.activeElement)
      ? document.activeElement.closest("[data-task-id]")?.dataset.taskId
      : null;
    renderTaskOrder(focusedTaskId);
  } else if (challengeStarted && activeStage === 1) {
    renderBranchPuzzle();
  } else if (challengeStarted && activeStage === 2) {
    renderDeliveryPuzzle();
  }
  updateLanguageStatus();
}

function updateStageHeading() {
  const stage = stages[activeStage];
  const number = String(activeStage + 1).padStart(2, "0");
  challengeEyebrow.textContent = tr("challenge_eyebrow", { number });
  challengeTitle.textContent = tr(`stage_${activeStage + 1}_title`);
  introIcon.textContent = stage.introIcon;
  introTitle.textContent = tr(`stage_${activeStage + 1}_intro_title`);
  introCopy.textContent = tr(`stage_${activeStage + 1}_intro_copy`);
  document.querySelector("#issue-number").textContent = `#${activeStage + 1}`;
  document.querySelector("#issue-description").textContent = tr(`issue_description_${activeStage + 1}`);
  const isComplete = completedStages.has(activeStage);
  const issueStatus = document.querySelector("#current-issue-status");
  issueStatus.textContent = tr(isComplete ? "issue_status_closed" : "issue_status_open");
  issueStatus.classList.toggle("is-closed", isComplete);
  introStageArt.hidden = !stage.introArt;
  if (stage.introArt) {
    introStageArt.src = stage.introArt;
    introStageArt.alt = tr(stage.introAltKey);
  }
  if (stage.activeArt) {
    taskStageArt.src = stage.activeArt;
    taskStageArt.alt = tr(stage.introAltKey);
    branchStageArt.alt = tr("stage_2_intro_alt");
  }
}

function updateTree(animate = false) {
  const previousCount = Number(progressTree.dataset.growth);
  const count = completedStages.size;
  const litCount = pullRequestMerged ? 3 : 0;
  progressTree.dataset.growth = String(litCount);
  progressTree.setAttribute("aria-label", tr("tree_aria", { count, lit: litCount }));
  document.querySelector("#tree-title").textContent = tr(pullRequestMerged ? "tree_title_merged" : "tree_title");
  progressLabel.textContent = tr(pullRequestMerged ? "tree_progress_merged" : "tree_progress", { count });
  [...achievementDots].forEach((dot, index) => {
    dot.classList.toggle("is-lit", index < litCount);
  });
  if (animate && litCount > previousCount) {
    progressTree.classList.remove("is-growing");
    void progressTree.offsetWidth;
    progressTree.classList.add("is-growing");
  }
}

function updateRepositoryProgress() {
  const count = completedStages.size;
  issuesCount.textContent = `${count}/3`;
  pullsCount.textContent = count === 3 ? "1" : "0";
  for (let index = 0; index < stages.length; index += 1) {
    const item = document.querySelector(`#issue-item-${index + 1}`);
    const status = document.querySelector(`#issue-status-${index + 1}`);
    const complete = completedStages.has(index);
    const wasComplete = item.classList.contains("is-complete");
    const current = !pullRequestMerged && activeStage === index;
    item.classList.toggle("is-current", current);
    item.classList.toggle("is-complete", complete);
    if (complete && !wasComplete) animateOnce(item, "just-completed");
    if (current) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
    status.textContent = tr(complete ? "issue_status_closed" : current ? "issue_status_open" : "issue_status_locked");
    item.querySelector(".issue-state-icon").textContent = complete ? "✓" : current ? "○" : "−";
  }
}

function updatePullRequest() {
  const ready = completedStages.size === stages.length;
  const wasReady = !pullRequestReview.hidden;
  pullRequestEmpty.hidden = ready;
  pullRequestReview.hidden = !ready;
  if (ready && !wasReady) animateOnce(pullRequestReview, "is-unlocking");
  document.querySelector(".pr-checks-section").classList.toggle("is-ready", ready);
  document.querySelector(".merge-row").classList.toggle("is-merged", pullRequestMerged);
  mergeButton.hidden = !ready || pullRequestMerged;
  openPostcardFromPrButton.hidden = !pullRequestMerged;
  prReadyBanner.classList.toggle("is-merged", pullRequestMerged);
  prReadyBanner.lastElementChild.textContent = tr(pullRequestMerged ? "pr_merged_banner" : "pr_ready_banner");
  document.querySelector("#pr-summary").textContent = tr(pullRequestMerged ? "pr_merged_summary" : "pr_summary");
  mergeStatus.textContent = tr(pullRequestMerged ? "pr_merged_status" : "merge_ready_note");
  for (let index = 0; index < stages.length; index += 1) {
    const workflowStatus = document.querySelector(`#workflow-status-${index + 1}`);
    const workflowItem = workflowStatus.closest("li");
    workflowItem.classList.toggle("is-passed", completedStages.has(index));
    workflowStatus.textContent = tr(
      completedStages.has(index) ? "workflow_passed" : "workflow_waiting",
      { issue: index + 1 },
    );
  }
  document.querySelector("#awaiting-pr-callout").hidden = !ready || pullRequestMerged;
}

function animateOnce(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
  const handleAnimationEnd = (event) => {
    if (event.target !== element) return;
    element.classList.remove(className);
    element.removeEventListener("animationend", handleAnimationEnd);
  };
  element.addEventListener("animationend", handleAnimationEnd);
}

function setRepositoryView(view, focus = false) {
  if (!Object.hasOwn(repositoryViews, view)) return;
  for (const tab of repositoryTabs) {
    const selected = tab.dataset.view === view;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  for (const [name, panel] of Object.entries(repositoryViews)) {
    panel.hidden = name !== view;
  }
  if (focus) repositoryTabs.find((tab) => tab.dataset.view === view)?.focus();
  if (view === "pulls" && completedStages.size === stages.length && !pullRequestMerged) {
    mergeButton.focus();
  }
}

function mergePullRequest() {
  if (completedStages.size !== stages.length || pullRequestMerged) return;
  pullRequestMerged = true;
  currentEndState = { kind: "merged_success", success: true, params: {} };
  openPostcardFromPrButton.hidden = false;
  openPostcardFromPrButton.focus({ preventScroll: true });
  updateTree(true);
  updateRepositoryProgress();
  updatePullRequest();
  renderEndState(currentEndState);
  saveProgress();
}

function getProgressSnapshot() {
  return {
    version: 4,
    activeStage,
    completedTasks,
    taskOrder,
    branchSelections,
    selectedDelivery,
    completedStages: [...completedStages],
    challengeStarted,
    endState: currentEndState,
    pullRequestMerged,
  };
}

function upgradeProgress(value) {
  let migrated = value;
  if (migrated?.version === 1) {
    let endState = null;
    if (migrated.endState && Number.isInteger(migrated.activeStage)) {
      const prefix = ["task", "branch", "test"][migrated.activeStage];
      const suffix = migrated.endState.success ? "success" : "error";
      endState = {
        kind: `${prefix}_${suffix}`,
        success: migrated.endState.success,
        params: migrated.activeStage === 0 && !migrated.endState.success ? { legacy: true } : {},
      };
    }
    migrated = { ...migrated, version: 2, endState };
  }
  if (migrated?.version === 2) {
    migrated = {
      ...migrated,
      version: 3,
      taskOrder: [...initialTaskOrder],
      branchSelections: [],
      selectedDelivery: null,
    };
  }
  if (migrated?.version === 3) {
    migrated = { ...migrated, version: 4, pullRequestMerged: false };
  }
  return migrated;
}

function isValidProgress(value) {
  if (!value || typeof value !== "object" || value.version !== 4) return false;
  if (!Number.isInteger(value.activeStage) || value.activeStage < 0 || value.activeStage >= stages.length) return false;
  if (!Array.isArray(value.completedStages) || !Array.isArray(value.completedTasks)) return false;
  if (!Array.isArray(value.taskOrder) || value.taskOrder.length !== tasks.length
    || new Set(value.taskOrder).size !== tasks.length
    || value.taskOrder.some((id) => !tasks.some((task) => task.id === id))) return false;
  if (!Array.isArray(value.branchSelections) || new Set(value.branchSelections).size !== value.branchSelections.length
    || value.branchSelections.some((id) => !validBranchChanges.includes(id))) return false;
  if (value.selectedDelivery !== null && !validDeliveryRows.includes(value.selectedDelivery)) return false;
  if (typeof value.challengeStarted !== "boolean") return false;
  if (typeof value.pullRequestMerged !== "boolean") return false;

  const expectedStages = value.completedStages.map((stage, index) => stage === index);
  if (expectedStages.some((isExpected) => !isExpected) || value.completedStages.length > stages.length) return false;
  const completedCount = value.completedStages.length;
  if (value.activeStage !== completedCount && value.activeStage !== Math.max(0, completedCount - 1)) return false;

  const seenTasks = new Set();
  for (const id of value.completedTasks) {
    const task = tasks.find((item) => item.id === id);
    if (!task || seenTasks.has(id) || task.needs.some((dependency) => !seenTasks.has(dependency))) return false;
    seenTasks.add(id);
  }
  if (value.activeStage !== 0 && value.completedTasks.length > 0) return false;
  if (!value.challengeStarted && (value.completedTasks.length > 0 || value.endState !== null)) return false;

  if (value.endState !== null) {
    const state = value.endState;
    if (!state || typeof state !== "object" || !Object.hasOwn(endStateKeys, state.kind)
      || typeof state.success !== "boolean"
      || !state.params || typeof state.params !== "object" || Array.isArray(state.params)) return false;
    if (state.success !== value.completedStages.includes(value.activeStage)) return false;
    if (state.kind === "merged_success" && !value.pullRequestMerged) return false;
  } else if (value.completedStages.includes(value.activeStage)) {
    return false;
  }
  if (value.pullRequestMerged
    && (value.completedStages.length !== stages.length || value.endState?.kind !== "merged_success")) return false;

  return value.completedTasks.length < tasks.length
    || (value.activeStage === 0 && value.endState?.success === true);
}

function setStorageStatus(key, isError = false) {
  storageStatusKey = key;
  storageStatus.textContent = tr(key);
  storageStatus.classList.toggle("is-error", isError);
}

function saveProgress() {
  if (!storageAvailable) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(getProgressSnapshot()));
    setStorageStatus("storage_saved");
  } catch {
    storageAvailable = false;
    setStorageStatus("storage_save_error", true);
  }
}

function restoreProgress() {
  let saved;
  try {
    saved = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    storageAvailable = false;
    setStorageStatus("storage_access_error", true);
    return false;
  }
  if (saved === null) return false;

  let parsed;
  try {
    parsed = JSON.parse(saved);
  } catch {
    storageAvailable = false;
    setStorageStatus("storage_damaged", true);
    return false;
  }
  const value = upgradeProgress(parsed);
  if (!isValidProgress(value)) {
    storageAvailable = false;
    setStorageStatus("storage_invalid", true);
    return false;
  }
  if (value.version !== parsed.version) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      storageAvailable = false;
      setStorageStatus("storage_save_error", true);
    }
  }

  activeStage = value.activeStage;
  completedTasks = [...value.completedTasks];
  taskOrder = [...value.taskOrder];
  branchSelections = [...value.branchSelections];
  selectedDelivery = value.selectedDelivery;
  pullRequestMerged = value.pullRequestMerged;
  value.completedStages.forEach((stage) => completedStages.add(stage));
  challengeStarted = value.challengeStarted;
  currentEndState = value.endState;
  setStorageStatus("storage_restored");
  return true;
}

function resetChallenge() {
  completedTasks = [];
  taskOrder = [...initialTaskOrder];
  branchSelections = [];
  selectedDelivery = null;
  taskOrderStatusState = null;
  branchStatusState = null;
  deliveryStatusState = null;
  currentEndState = null;
  challengeStarted = true;
  renderActiveChallenge();
  saveProgress();
}

function renderActiveChallenge() {
  endPanel.hidden = true;
  postcardPanel.hidden = true;
  intro.hidden = true;
  gamePanel.hidden = activeStage !== 0;
  branchPanel.hidden = activeStage !== 1;
  testsPanel.hidden = activeStage !== 2;
  retryButton.hidden = false;
  endDetail.hidden = true;

  renderCurrentPuzzle();
  const currentPanel = [gamePanel, branchPanel, testsPanel][activeStage];
  currentPanel.querySelector("button, input")?.focus();
}

function taskName(id) {
  return tr(`task_${id}`);
}

function taskNeeds(task) {
  if (task.needs.length === 0) return tr("no_requirements");
  const names = task.needs.map(taskName).join(tr("task_join"));
  return tr("task_requires", { tasks: names });
}

function setPuzzleStatus(element, state, isError = false) {
  element.textContent = state ? tr(state.key, state.values) : "";
  element.classList.toggle("is-error", isError);
}

function renderCurrentPuzzle() {
  if (activeStage === 0) renderTaskOrder();
  if (activeStage === 1) renderBranchPuzzle();
  if (activeStage === 2) renderDeliveryPuzzle();
}

function renderTaskOrder(focusTaskId = null) {
  taskOrderList.replaceChildren();
  stepLabel.textContent = tr("task_count_label");
  taskOrder.forEach((id, index) => {
    const task = tasks.find((item) => item.id === id);
    const row = document.createElement("li");
    row.className = "task-order-item";
    row.style.setProperty("--task-index", String(index));
    row.draggable = true;
    row.tabIndex = 0;
    row.dataset.taskId = id;
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", tr("task_order_position", {
      task: taskName(id),
      position: index + 1,
      total: taskOrder.length,
    }));

    const handle = document.createElement("span");
    handle.className = "task-order-handle";
    handle.setAttribute("aria-hidden", "true");
    handle.textContent = "⠿";

    const details = document.createElement("span");
    details.className = "task-order-details";
    const name = document.createElement("strong");
    name.textContent = taskName(id);
    const needs = document.createElement("small");
    needs.textContent = taskNeeds(task);
    details.append(name, needs);

    const controls = document.createElement("span");
    controls.className = "task-order-controls";
    for (const [direction, key, icon] of [
      [-1, "task_order_move_up", "↑"],
      [1, "task_order_move_down", "↓"],
    ]) {
      const button = document.createElement("button");
      button.className = "task-move-button";
      button.type = "button";
      button.dataset.moveTask = id;
      button.dataset.direction = String(direction);
      button.setAttribute("aria-label", tr(key, { task: taskName(id) }));
      button.disabled = direction < 0 ? index === 0 : index === taskOrder.length - 1;
      button.textContent = icon;
      controls.append(button);
    }

    row.append(handle, details, controls);
    taskOrderList.append(row);
  });
  if (focusTaskId) taskOrderList.querySelector(`[data-task-id="${focusTaskId}"]`)?.focus();
  setPuzzleStatus(taskOrderStatus, taskOrderStatusState, Boolean(taskOrderStatusState?.error));
}

function moveTask(id, direction, focus = true) {
  const index = taskOrder.indexOf(id);
  const destination = index + direction;
  if (index < 0 || destination < 0 || destination >= taskOrder.length) return;
  taskOrder.splice(index, 1);
  taskOrder.splice(destination, 0, id);
  taskOrderStatusState = {
    key: "task_order_moved",
    values: { task: taskName(id), position: destination + 1, total: taskOrder.length },
  };
  renderTaskOrder(focus ? id : null);
  saveProgress();
}

function checkTaskOrder() {
  const positions = new Map(taskOrder.map((id, index) => [id, index]));
  for (const [index, id] of taskOrder.entries()) {
    const task = tasks.find((item) => item.id === id);
    const missing = task.needs.filter((dependency) => positions.get(dependency) > index);
    if (missing.length > 0) {
      taskOrderStatusState = {
        key: "task_order_wrong",
        error: true,
        values: { task: taskName(id), requirements: missing.map(taskName).join(tr("task_join")) },
      };
      setPuzzleStatus(taskOrderStatus, taskOrderStatusState, true);
      saveProgress();
      return;
    }
  }
  taskOrderStatusState = null;
  setPuzzleStatus(taskOrderStatus, null);
  completeStage("task_success");
}

function renderBranchPuzzle() {
  document.querySelectorAll('input[name="branch-change"]').forEach((input) => {
    input.checked = branchSelections.includes(input.value);
  });
  setPuzzleStatus(branchMessage, branchStatusState, Boolean(branchStatusState?.error));
}

function checkBranchResolution() {
  const selection = [...branchSelections].sort();
  const expected = ["garlands", "star-lights"].sort();
  if (selection.length === expected.length && selection.every((value, index) => value === expected[index])) {
    branchStatusState = null;
    setPuzzleStatus(branchMessage, null);
    completeStage("branch_success");
    return;
  }
  branchStatusState = { key: "branch_error_feedback", error: true };
  setPuzzleStatus(branchMessage, branchStatusState, true);
  saveProgress();
}

function renderDeliveryPuzzle() {
  document.querySelectorAll('input[name="delivery-row"]').forEach((input) => {
    input.checked = selectedDelivery === input.value;
    input.setAttribute("aria-label", tr("delivery_radio_aria", {
      item: tr(`delivery_${input.value}`),
    }));
  });
  setPuzzleStatus(deliveryMessage, deliveryStatusState, Boolean(deliveryStatusState?.error));
}

function inspectDeliveryRow(row) {
  selectedDelivery = row;
  if (row === "ribbons") {
    deliveryStatusState = null;
    setPuzzleStatus(deliveryMessage, null);
    completeStage("test_success");
    return;
  }
  deliveryStatusState = { key: "delivery_error_feedback", error: true };
  setPuzzleStatus(deliveryMessage, deliveryStatusState, true);
  saveProgress();
}

function handleTaskOrderClick(event) {
  const button = event.target.closest("[data-move-task]");
  if (!button) return;
  moveTask(button.dataset.moveTask, Number(button.dataset.direction));
}

function handleTaskOrderKeydown(event) {
  if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
  const row = event.target.closest("[data-task-id]");
  if (!row || event.target !== row) return;
  event.preventDefault();
  moveTask(row.dataset.taskId, event.key === "ArrowUp" ? -1 : 1);
}

function handleTaskDragStart(event) {
  const row = event.target.closest("[data-task-id]");
  if (!row || !event.dataTransfer) return;
  draggedTaskId = row.dataset.taskId;
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", draggedTaskId);
  row.classList.add("is-dragging");
}

function handleTaskDragOver(event) {
  if (!draggedTaskId) return;
  const target = event.target.closest("[data-task-id]");
  if (!target || target.dataset.taskId === draggedTaskId) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
}

function handleTaskDrop(event) {
  const target = event.target.closest("[data-task-id]");
  if (!target || !draggedTaskId || target.dataset.taskId === draggedTaskId) return;
  event.preventDefault();
  const draggedIndex = taskOrder.indexOf(draggedTaskId);
  const targetIndex = taskOrder.indexOf(target.dataset.taskId);
  const [moved] = taskOrder.splice(draggedIndex, 1);
  const insertAfter = event.clientY > target.getBoundingClientRect().top + target.offsetHeight / 2;
  const destination = targetIndex + (insertAfter ? 1 : 0);
  taskOrder.splice(destination > draggedIndex ? destination - 1 : destination, 0, moved);
  taskOrderStatusState = {
    key: "task_order_moved",
    values: { task: taskName(moved), position: taskOrder.indexOf(moved) + 1, total: taskOrder.length },
  };
  draggedTaskId = null;
  renderTaskOrder(moved);
  saveProgress();
}

function clearDraggedTask() {
  taskOrderList.querySelector(".is-dragging")?.classList.remove("is-dragging");
  draggedTaskId = null;
}

function handleBranchSelectionChange() {
  branchSelections = [...document.querySelectorAll('input[name="branch-change"]:checked')].map((input) => input.value);
  branchStatusState = {
    key: "branch_selection_status",
    values: { count: branchSelections.length },
  };
  setPuzzleStatus(branchMessage, branchStatusState);
  saveProgress();
}

function handleDeliverySelectionChange(event) {
  const input = event.target.closest('input[name="delivery-row"]');
  if (input) inspectDeliveryRow(input.value);
}

function completeStage(kind) {
  completedStages.add(activeStage);
  animateOnce(document.querySelector(".challenge-card"), "is-completing");
  updateTree(true);
  showEndState(kind);
}

function showEndState(kind, params = {}) {
  currentEndState = { kind, success: kind.endsWith("_success"), params };
  renderEndState(currentEndState);
  saveProgress();
}

function endStateValues(state) {
  if (state.kind !== "task_error") return {};
  if (state.params.legacy) return {};
  const requirements = state.params.missingIds.map(taskName).join(tr("task_join"));
  return {
    task: taskName(state.params.taskId).toLocaleLowerCase(currentLanguage),
    requirements,
  };
}

function renderEndState(state, focus = true) {
  if (state.kind === "test_success" && !pullRequestMerged) {
    endPanel.hidden = true;
    postcardPanel.hidden = true;
    intro.hidden = true;
    gamePanel.hidden = true;
    branchPanel.hidden = true;
    testsPanel.hidden = true;
    updateRepositoryProgress();
    updatePullRequest();
    if (focus) setRepositoryView("pulls");
    return;
  }
  if (state.kind === "merged_success" && focus) setRepositoryView("pulls");
  const shouldAnimateReaction = endPanel.hidden || renderedReaction !== `${activeStage}:${state.kind}`;
  intro.hidden = true;
  gamePanel.hidden = true;
  branchPanel.hidden = true;
  testsPanel.hidden = true;
  const [titleKey, copyKey] = endStateKeys[state.kind];
  endTitle.textContent = tr(titleKey);
  endCopy.textContent = state.kind === "task_error" && state.params.legacy
    ? tr("task_error_legacy_copy")
    : tr(copyKey, endStateValues(state));
  endIcon.textContent = state.success ? (activeStage === 2 ? "✓" : "✦") : "↺";
  feedbackArt.src = state.success
    ? (stages[activeStage].successArt ?? "assets/mona/mona-correct.png")
    : "assets/mona/mona-try-again.png";
  feedbackArt.hidden = false;
  endPanel.classList.toggle("is-failure", !state.success);
  endPanel.classList.toggle("is-success", state.success);
  endDetail.hidden = true;
  retryButton.hidden = state.success && activeStage < stages.length - 1;
  retryButton.textContent = tr(state.success ? "play_again" : "retry_challenge");
  nextButton.hidden = !state.success || activeStage === stages.length - 1;
  nextLabel.textContent = tr("next_challenge");
  endPanel.hidden = false;
  if (shouldAnimateReaction) {
    renderedReaction = `${activeStage}:${state.kind}`;
    const animationToken = ++reactionAnimationToken;
    feedbackArt.classList.remove("is-celebrating", "is-thinking");
    window.requestAnimationFrame(() => {
      if (animationToken === reactionAnimationToken && !endPanel.hidden) {
        feedbackArt.classList.add(state.success ? "is-celebrating" : "is-thinking");
      }
    });
  }
  const hasPostcard = state.kind === "merged_success" && pullRequestMerged;
  postcardPanel.hidden = !hasPostcard;
  openPostcardButton.hidden = !hasPostcard;
  updateRepositoryProgress();
  updatePullRequest();
  if (hasPostcard) {
    if (focus) openPostcardDialog();
    else if (postcardDialog.open) preparePostcardDownload();
  } else {
    if (postcardDialog.open) closePostcardDialog();
    if (focus) (nextButton.hidden ? retryButton : nextButton).focus();
  }
}

function continueJourney() {
  activeStage += 1;
  completedTasks = [];
  challengeStarted = false;
  currentEndState = null;
  renderedReaction = null;
  branchSelections = [];
  selectedDelivery = null;
  taskOrderStatusState = null;
  branchStatusState = null;
  deliveryStatusState = null;
  updateStageHeading();
  updateRepositoryProgress();
  setRepositoryView("issues");
  endPanel.hidden = true;
  postcardPanel.hidden = true;
  intro.hidden = false;
  intro.querySelector("button").focus();
  document.querySelector("#reto").scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });
  saveProgress();
}

function resetJourney() {
  activeStage = 0;
  completedTasks = [];
  taskOrder = [...initialTaskOrder];
  branchSelections = [];
  selectedDelivery = null;
  pullRequestMerged = false;
  completedStages.clear();
  challengeStarted = false;
  currentEndState = null;
  renderedReaction = null;
  taskOrderStatusState = null;
  branchStatusState = null;
  deliveryStatusState = null;
  updateStageHeading();
  updateTree();
  updateRepositoryProgress();
  updatePullRequest();
  setRepositoryView("issues");
  intro.hidden = false;
  gamePanel.hidden = true;
  branchPanel.hidden = true;
  testsPanel.hidden = true;
  endPanel.hidden = true;
  postcardPanel.hidden = true;
  let cleared = false;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    storageAvailable = true;
    cleared = true;
  } catch {
    storageAvailable = false;
  }
  setStorageStatus(cleared ? "storage_reset" : "storage_reset_error", !cleared);
  intro.querySelector("button").focus();
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      let decoded;
      try {
        decoded = typeof image.decode === "function" ? image.decode() : Promise.resolve();
      } catch (error) {
        reject(error);
        return;
      }
      Promise.resolve(decoded).then(() => {
        if (image.naturalWidth === 0 || image.naturalHeight === 0) {
          reject(new Error(`The postcard image has no decoded pixels: ${src}`));
          return;
        }
        resolve(image);
      }, reject);
    };
    image.onerror = () => reject(new Error(`Could not load local asset: ${src}`));
    image.src = src;
  });
}

function openPostcardDialog() {
  if (!pullRequestMerged) return;
  if (!postcardDialog.open) {
    postcardFocusReturn = document.activeElement === openPostcardButton
      ? openPostcardButton
      : openPostcardFromPrButton;
    postcardScrollY = window.scrollY;
    bodyStyleBeforePostcard = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
    };
    Object.assign(document.body.style, {
      position: "fixed",
      top: `-${postcardScrollY}px`,
      left: "0",
      right: "0",
      width: `${document.documentElement.clientWidth}px`,
      overflow: "hidden",
    });
    postcardDialog.showModal();
    closePostcardButton.focus({ preventScroll: true });
  }
  preparePostcardDownload();
}

function closePostcardDialog() {
  if (!postcardDialog.open) return;
  postcardDialog.close();
  restoreAfterPostcardDialog();
}

function restoreAfterPostcardDialog() {
  if (!bodyStyleBeforePostcard) return;
  Object.assign(document.body.style, bodyStyleBeforePostcard);
  bodyStyleBeforePostcard = null;
  window.scrollTo({ left: 0, top: postcardScrollY, behavior: "instant" });
  window.requestAnimationFrame(() => {
    if (postcardFocusReturn?.isConnected && !postcardFocusReturn.closest("[hidden]")) {
      postcardFocusReturn.focus({ preventScroll: true });
    }
  });
}

function canvasToPngBlob(canvas) {
  const fromDataUrl = async () => {
    const response = await fetch(canvas.toDataURL("image/png"));
    if (!response.ok) throw new Error("The browser could not read the postcard PNG fallback.");
    return response.blob();
  };
  return new Promise((resolve, reject) => {
    const useFallback = () => {
      fromDataUrl().then(resolve, reject);
    };
    try {
      if (typeof canvas.toBlob === "function") {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else useFallback();
        }, "image/png");
        return;
      }

      useFallback();
    } catch {
      useFallback();
    }
  });
}

async function validatePostcardPng(blob) {
  if (blob.type !== "image/png" || blob.size < 24) {
    throw new Error("The browser returned an invalid postcard PNG.");
  }
  const header = new DataView(await blob.slice(0, 24).arrayBuffer());
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (signature.some((byte, index) => header.getUint8(index) !== byte)
    || header.getUint32(16) !== 1200 || header.getUint32(20) !== 630) {
    throw new Error("The postcard PNG has an invalid signature or dimensions.");
  }
}

async function createLocalizedPostcardBase() {
  const response = await fetch("postal.svg");
  if (!response.ok) throw new Error(`Could not load postcard.svg (${response.status}).`);
  const source = await response.text();
  const parsed = new DOMParser().parseFromString(source, "image/svg+xml");
  if (parsed.querySelector("parsererror")) throw new Error("The postcard SVG could not be parsed.");
  parsed.querySelector("#title").textContent = tr("postal_accessible_title");
  parsed.querySelector("#description").textContent = tr("postal_accessible_description");
  const textIds = {
    "postal-brand": "postal_brand",
    "postal-title-line-one": "postal_title_line_one",
    "postal-title-line-two": "postal_title_line_two",
    "postal-copy-line-one": "postal_copy_line_one",
    "postal-copy-line-two": "postal_copy_line_two",
    "postal-greeting": "postal_greeting",
  };
  for (const [id, key] of Object.entries(textIds)) {
    const element = parsed.querySelector(`[id="${id}"]`);
    if (!element) throw new Error(`The postcard template is missing ${id}.`);
    element.textContent = tr(key);
  }
  const blob = new Blob([new XMLSerializer().serializeToString(parsed.documentElement)], {
    type: "image/svg+xml",
  });
  const url = URL.createObjectURL(blob);
  postcardArtworkUrls.add(url);
  return url;
}

function updateDownloadStatus() {
  const labels = {
    preparing: ["download_preparing_label", "download_preparing_status"],
    ready: ["download_ready_label", "download_ready_status"],
    error: ["download_unavailable_label", "download_error_status"],
    file_error: ["download_unavailable_label", "download_file_protocol_status"],
  };
  const [labelKey, statusKey] = labels[downloadState];
  downloadLabel.textContent = tr(labelKey);
  downloadStatus.textContent = tr(statusKey);
}

function markDownloadError(fileProtocol = false) {
  downloadState = fileProtocol ? "file_error" : "error";
  downloadPostcard.removeAttribute("href");
  downloadPostcard.setAttribute("aria-disabled", "true");
  downloadPostcard.setAttribute("tabindex", "-1");
  updateDownloadStatus();
}

async function preparePostcardDownload() {
  const renderVersion = ++postcardRenderVersion;
  downloadPostcard.removeAttribute("href");
  downloadPostcard.setAttribute("aria-disabled", "true");
  downloadPostcard.setAttribute("tabindex", "-1");
  downloadState = "preparing";
  updateDownloadStatus();

  try {
    const [baseUrl, mona] = await Promise.all([
      createLocalizedPostcardBase(),
      loadImage("assets/mona/mona-final.png"),
    ]);
    if (renderVersion !== postcardRenderVersion) return;
    postcardBase.src = baseUrl;
    const base = await loadImage(baseUrl);
    if (renderVersion !== postcardRenderVersion) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("The browser could not create the postcard canvas.");
    context.drawImage(base, 0, 0, canvas.width, canvas.height);
    context.drawImage(mona, 308, 105, 390, 390);
    const blob = await canvasToPngBlob(canvas);
    await validatePostcardPng(blob);
    if (renderVersion !== postcardRenderVersion) return;

    if (postcardDownloadUrl) URL.revokeObjectURL(postcardDownloadUrl);
    postcardDownloadUrl = URL.createObjectURL(blob);
    downloadPostcard.href = postcardDownloadUrl;
    downloadPostcard.setAttribute("aria-disabled", "false");
    downloadPostcard.removeAttribute("tabindex");
    downloadState = "ready";
    updateDownloadStatus();
  } catch (error) {
    if (renderVersion === postcardRenderVersion) {
      markDownloadError(window.location.protocol === "file:");
    }
    console.error(error);
  }
}

enterGame.addEventListener("click", () => {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  document.querySelector("#reto").scrollIntoView({ behavior });
  challengeTitle.focus({ preventScroll: true });
});

languageSelect.addEventListener("change", (event) => setLanguage(event.target.value));
startButton.addEventListener("click", resetChallenge);
retryButton.addEventListener("click", () => {
  if (completedStages.size === stages.length) {
    resetJourney();
    return;
  }
  resetChallenge();
});
nextButton.addEventListener("click", continueJourney);
resetButton.addEventListener("click", resetJourney);
openPostcardButton.addEventListener("click", openPostcardDialog);
openPostcardFromPrButton.addEventListener("click", openPostcardDialog);
closePostcardButton.addEventListener("click", closePostcardDialog);
postcardDialog.addEventListener("close", restoreAfterPostcardDialog);
postcardDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closePostcardDialog();
});
postcardDialog.addEventListener("click", (event) => {
  if (event.target === postcardDialog) closePostcardDialog();
});
mergeButton.addEventListener("click", mergePullRequest);
repositoryTabs.forEach((tab) => {
  tab.addEventListener("click", () => setRepositoryView(tab.dataset.view));
});
document.querySelector(".repo-navigation").addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  const currentIndex = repositoryTabs.indexOf(document.activeElement);
  const nextIndex = event.key === "Home"
    ? 0
    : event.key === "End"
      ? repositoryTabs.length - 1
      : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + repositoryTabs.length) % repositoryTabs.length;
  setRepositoryView(repositoryTabs[nextIndex].dataset.view, true);
});
document.querySelectorAll("[data-open-view]").forEach((button) => {
  button.addEventListener("click", () => setRepositoryView(button.dataset.openView, true));
});
taskOrderList.addEventListener("click", handleTaskOrderClick);
taskOrderList.addEventListener("keydown", handleTaskOrderKeydown);
taskOrderList.addEventListener("dragstart", handleTaskDragStart);
taskOrderList.addEventListener("dragover", handleTaskDragOver);
taskOrderList.addEventListener("drop", handleTaskDrop);
taskOrderList.addEventListener("dragend", clearDraggedTask);
checkTaskOrderButton.addEventListener("click", checkTaskOrder);
resetTaskOrderButton.addEventListener("click", () => {
  taskOrder = [...initialTaskOrder];
  taskOrderStatusState = null;
  renderTaskOrder();
  saveProgress();
});
branchPanel.addEventListener("change", handleBranchSelectionChange);
document.querySelector("#check-branch-resolution").addEventListener("click", checkBranchResolution);
testsPanel.addEventListener("change", handleDeliverySelectionChange);

window.addEventListener("pagehide", () => {
  if (postcardDownloadUrl) URL.revokeObjectURL(postcardDownloadUrl);
  postcardArtworkUrls.forEach((url) => URL.revokeObjectURL(url));
});

restoreLanguagePreference();
applyTranslations();
restoreProgress();
updateStageHeading();
updateTree();
updateRepositoryProgress();
updatePullRequest();
setRepositoryView(pullRequestMerged ? "pulls" : "issues");
if (currentEndState) {
  renderEndState(currentEndState);
} else if (challengeStarted) {
  renderActiveChallenge();
} else {
  intro.hidden = false;
  gamePanel.hidden = true;
  branchPanel.hidden = true;
  testsPanel.hidden = true;
  endPanel.hidden = true;
  postcardPanel.hidden = true;
}
