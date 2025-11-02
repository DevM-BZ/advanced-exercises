// Exercise 14: Multi-Step Form
// Complete the TODOs below

const stepsDefinition = [
  {
    id: "profile",
    title: "Profile Information",
    description: "Share contact details so we can tailor the experience.",
    fields: ["name", "email", "company"],
  },
  {
    id: "plan",
    title: "Plan Selection",
    description: "Pick a plan and optional add-ons that fit your team.",
    fields: ["plan", "addOns", "teamSize"],
  },
  {
    id: "review",
    title: "Goals & Confirmation",
    description: "Tell us your focus areas and confirm the details.",
    fields: ["goals", "terms"],
  },
];

const planOptions = [
  {
    id: "starter",
    title: "Starter",
    price: 19,
    perks: ["Core analytics", "Email support", "Single workspace"],
  },
  {
    id: "growth",
    title: "Growth",
    price: 49,
    perks: ["Advanced dashboards", "Priority support", "3 workspaces"],
  },
  {
    id: "scale",
    title: "Scale",
    price: 99,
    perks: ["Unlimited workspaces", "Dedicated manager", "Custom reporting"],
  },
];

const addOnOptions = [
  {
    id: "analytics",
    label: "Advanced analytics pack",
    price: 15,
  },
  {
    id: "support",
    label: "24/7 priority support",
    price: 25,
  },
  {
    id: "training",
    label: "Team onboarding workshop",
    price: 35,
  },
];

const teamSizes = [
  { value: "1-5", label: "1-5 people" },
  { value: "6-15", label: "6-15 people" },
  { value: "16-30", label: "16-30 people" },
  { value: "31-100", label: "31-100 people" },
  { value: "100+", label: "100+ people" },
];

const initialForm = {
  name: "",
  email: "",
  company: "",
  plan: "starter",
  addOns: [],
  teamSize: "1-5",
  goals: "",
  terms: false,
};

const focusTargetForStep = (stepIndex) => {
  if (stepIndex === 0) return "nameInput";
  if (stepIndex === 2) return "goalsInput";
  return null;
};

// TODO 1: Define your state object
const state = {
  stepIndex: 0,
  form: { ...initialForm },
  errors: {},
  touched: {},
  completed: false,
  submittedAt: null,
  focusField: "nameInput",
};

// TODO 2: Create updateState function
function updateState(changes) {
  Object.assign(state, changes);
  render();
}

const escapeHtml = (str) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const validateForm = (form) => {
  const errors = {};
  if (form.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }
  const email = form.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (!planOptions.some((plan) => plan.id === form.plan)) {
    errors.plan = "Select a plan to continue.";
  }
  if (!form.teamSize) {
    errors.teamSize = "Choose the approximate team size.";
  }
  if (form.goals.trim().length < 12) {
    errors.goals = "Describe your goals in at least 12 characters.";
  }
  if (!form.terms) {
    errors.terms = "You must accept the terms to continue.";
  }
  return errors;
};

const getStepFields = (stepIndex) =>
  stepsDefinition[stepIndex]?.fields ?? [];

const calculateTotal = (form) => {
  const plan = planOptions.find((option) => option.id === form.plan);
  const planPrice = plan ? plan.price : 0;
  const addOnTotal = form.addOns.reduce((sum, addOnId) => {
    const addOn = addOnOptions.find((option) => option.id === addOnId);
    return addOn ? sum + addOn.price : sum;
  }, 0);
  return planPrice + addOnTotal;
};

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  const currentStep = stepsDefinition[state.stepIndex];
  const stepFields = getStepFields(state.stepIndex);
  const currentErrors = Object.fromEntries(
    Object.entries(state.errors).filter(([field]) =>
      stepFields.includes(field)
    )
  );

  const planCards = planOptions
    .map((plan) => {
      const isSelected = state.form.plan === plan.id;
      return `
        <label class="plan-card ${isSelected ? "selected" : ""}">
          <input
            type="radio"
            name="plan"
            value="${plan.id}"
            ${isSelected ? "checked" : ""}
            data-field="plan"
          >
          <div class="plan-header">
            <h4>${escapeHtml(plan.title)}</h4>
            <span class="price">$${plan.price}/mo</span>
          </div>
          <ul class="perks">
            ${plan.perks.map((perk) => `<li>${escapeHtml(perk)}</li>`).join("")}
          </ul>
        </label>
      `;
    })
    .join("");

  const addOnList = addOnOptions
    .map((addOn) => {
      const checked = state.form.addOns.includes(addOn.id);
      return `
        <label class="addon">
          <input
            type="checkbox"
            value="${addOn.id}"
            ${checked ? "checked" : ""}
            data-field="addOns"
          >
          <span>${escapeHtml(addOn.label)}</span>
          <span class="addon-price">+$${addOn.price}/mo</span>
        </label>
      `;
    })
    .join("");

  const summaryPlan = planOptions.find(
    (plan) => plan.id === state.form.plan
  );
  const total = calculateTotal(state.form);

  const addOnSummaryLines = state.form.addOns
    .map((id) => addOnOptions.find((item) => item.id === id))
    .filter(Boolean)
    .map((item) => `${item.label} (+$${item.price}/mo)`);

  const addOnSummaryMarkup =
    addOnSummaryLines.length > 0
      ? addOnSummaryLines
          .map((line) => `<span class="addon-line">${escapeHtml(line)}</span>`)
          .join("")
      : "<span class='subtle'>No add-ons selected</span>";

  const progress = ((state.stepIndex) / (stepsDefinition.length - 1)) * 100;

  app.innerHTML = `
    <div class="multistep-form">
      <header class="form-header">
        <div class="progress">
          <div class="progress-track">
            <div class="progress-fill" style="width: ${progress}%;"></div>
          </div>
          <div class="progress-labels">
            ${stepsDefinition
              .map(
                (step, index) => `
                  <span class="${index === state.stepIndex ? "active" : index < state.stepIndex ? "completed" : ""}">
                    ${index + 1}. ${escapeHtml(step.title)}
                  </span>
                `
              )
              .join("")}
          </div>
        </div>
      </header>

      ${
        state.completed
          ? `
            <section class="completion">
              <h2>🎉 Submission complete</h2>
              <p>Thanks ${escapeHtml(
                state.form.name || "there"
              )}! We've captured your preferences and will reach out at <strong>${escapeHtml(
                state.form.email
              )}</strong>.</p>
              <div class="summary-card">
                <h3>Plan summary</h3>
                <ul>
                  <li><strong>Plan:</strong> ${escapeHtml(
                    summaryPlan?.title ?? ""
                  )} ($${summaryPlan?.price ?? 0}/mo)</li>
                  <li><strong>Add-ons:</strong> ${addOnSummaryMarkup}</li>
                  <li><strong>Team size:</strong> ${escapeHtml(
                    teamSizes.find((t) => t.value === state.form.teamSize)
                      ?.label ?? ""
                  )}</li>
                  <li><strong>Goals:</strong> ${escapeHtml(
                    state.form.goals
                  )}</li>
                </ul>
                <p class="total">Monthly total: <strong>$${total}/mo</strong></p>
              </div>
              <button type="button" data-action="restart">Start another submission</button>
            </section>
          `
          : `
            <section class="step">
              <div class="step-intro">
                <h2>${escapeHtml(currentStep.title)}</h2>
                <p>${escapeHtml(currentStep.description)}</p>
              </div>

              ${
                currentStep.id === "profile"
                  ? `
                    <div class="form-grid">
                      <label>
                        Full name
                        <input
                          id="nameInput"
                          type="text"
                          value="${escapeHtml(state.form.name)}"
                          data-field="name"
                          placeholder="Jordan Smith"
                        >
                        ${
                          state.touched.name && currentErrors.name
                            ? `<span class="error">${escapeHtml(
                                currentErrors.name
                              )}</span>`
                            : ""
                        }
                      </label>
                      <label>
                        Work email
                        <input
                          type="email"
                          value="${escapeHtml(state.form.email)}"
                          data-field="email"
                          placeholder="you@company.com"
                        >
                        ${
                          state.touched.email && currentErrors.email
                            ? `<span class="error">${escapeHtml(
                                currentErrors.email
                              )}</span>`
                            : ""
                        }
                      </label>
                      <label>
                        Company
                        <input
                          type="text"
                          value="${escapeHtml(state.form.company)}"
                          data-field="company"
                          placeholder="Acme Inc."
                        >
                      </label>
                    </div>
                  `
                  : ""
              }

              ${
                currentStep.id === "plan"
                  ? `
                    <div class="plan-options">
                      ${planCards}
                    </div>
                    ${
                      state.touched.plan && currentErrors.plan
                        ? `<p class="error">${escapeHtml(
                            currentErrors.plan
                          )}</p>`
                        : ""
                    }
                    <div class="addons">
                      <h3>Optional add-ons</h3>
                      ${addOnList}
                    </div>
                    <label class="team-select">
                      Team size
                      <select data-field="teamSize">
                        ${teamSizes
                          .map(
                            (size) => `
                              <option value="${size.value}" ${
                              state.form.teamSize === size.value ? "selected" : ""
                            }>${escapeHtml(size.label)}</option>
                            `
                          )
                          .join("")}
                      </select>
                      ${
                        state.touched.teamSize && currentErrors.teamSize
                          ? `<span class="error">${escapeHtml(
                              currentErrors.teamSize
                            )}</span>`
                          : ""
                      }
                    </label>
                  `
                  : ""
              }

              ${
                currentStep.id === "review"
                  ? `
                    <div class="summary-card">
                      <h3>Plan summary</h3>
                      <ul>
                        <li>
                          <span>Plan</span>
                          <span>${escapeHtml(
                            summaryPlan?.title ?? ""
                          )} · $${summaryPlan?.price ?? 0}/mo</span>
                        </li>
                        <li>
                          <span>Add-ons</span>
                          <span>${addOnSummaryMarkup}</span>
                        </li>
                        <li>
                          <span>Team size</span>
                          <span>${escapeHtml(
                            teamSizes.find(
                              (size) => size.value === state.form.teamSize
                            )?.label ?? ""
                          )}</span>
                        </li>
                        <li>
                          <span>Monthly total</span>
                          <span class="total">$${total}/mo</span>
                        </li>
                      </ul>
                    </div>
                    <label>
                      Primary goals
                      <textarea
                        id="goalsInput"
                        rows="4"
                        data-field="goals"
                        placeholder="Tell us how we can support your team..."
                      >${escapeHtml(state.form.goals)}</textarea>
                      ${
                        state.touched.goals && currentErrors.goals
                          ? `<span class="error">${escapeHtml(
                              currentErrors.goals
                            )}</span>`
                          : ""
                      }
                    </label>
                    <label class="terms">
                      <input
                        type="checkbox"
                        data-field="terms"
                        ${state.form.terms ? "checked" : ""}
                      >
                      <span>I agree to the terms and understand billing occurs monthly.</span>
                    </label>
                    ${
                      state.touched.terms && currentErrors.terms
                        ? `<p class="error">${escapeHtml(
                            currentErrors.terms
                          )}</p>`
                        : ""
                    }
                  `
                  : ""
              }
            </section>

            <footer class="actions">
              <button
                type="button"
                class="secondary"
                data-action="back"
                ${state.stepIndex === 0 ? "disabled" : ""}
              >
                Back
              </button>
              <button
                type="button"
                data-action="${state.stepIndex === stepsDefinition.length - 1 ? "submit" : "next"}"
              >
                ${state.stepIndex === stepsDefinition.length - 1 ? "Submit" : "Continue"}
              </button>
            </footer>
          `
      }
    </div>
  `;

  if (!state.completed && state.focusField) {
    const targetEl = document.getElementById(state.focusField);
    if (targetEl) {
      targetEl.focus();
      if (targetEl.tagName === "INPUT" || targetEl.tagName === "TEXTAREA") {
        targetEl.select();
      }
    }
    state.focusField = null;
  }
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

const updateFormField = (field, value) => {
  const form = { ...state.form };
  if (field === "addOns") {
    const exists = form.addOns.includes(value);
    form.addOns = exists
      ? form.addOns.filter((id) => id !== value)
      : [...form.addOns, value];
  } else if (field === "terms") {
    form.terms = value;
  } else {
    form[field] = value;
  }
  const errors = validateForm(form);
  const touched = { ...state.touched, [field]: true };
  updateState({ form, errors, touched });
};

const markStepTouched = (stepIndex) => {
  const fields = getStepFields(stepIndex);
  const nextTouched = { ...state.touched };
  fields.forEach((field) => {
    nextTouched[field] = true;
  });
  return nextTouched;
};

const canAdvance = (stepIndex, errors) => {
  const fields = getStepFields(stepIndex);
  return fields.every((field) => !errors[field]);
};

if (appEl) {
  appEl.addEventListener("input", (event) => {
    const field = event.target.dataset.field;
    if (!field) return;
    if (field === "terms" || field === "addOns") return;
    updateFormField(field, event.target.value);
  });

  appEl.addEventListener("change", (event) => {
    const field = event.target.dataset.field;
    if (!field) return;
    if (field === "terms") {
      updateFormField(field, event.target.checked);
    } else if (field === "addOns") {
      updateFormField(field, event.target.value);
    } else {
      updateFormField(field, event.target.value);
    }
  });

  appEl.addEventListener("focusout", (event) => {
    const field = event.target.dataset.field;
    if (!field) return;
    if (!state.touched[field]) {
      const touched = { ...state.touched, [field]: true };
      updateState({ touched });
    }
  });

  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const action = button.dataset.action;

    if (action === "back") {
      if (state.stepIndex === 0) return;
      updateState({
        stepIndex: state.stepIndex - 1,
        focusField: focusTargetForStep(state.stepIndex - 1),
      });
      return;
    }

    if (action === "next") {
      const touched = markStepTouched(state.stepIndex);
      const errors = validateForm(state.form);
      if (!canAdvance(state.stepIndex, errors)) {
        updateState({ errors, touched });
        return;
      }
      updateState({
        stepIndex: state.stepIndex + 1,
        errors,
        touched,
        focusField: focusTargetForStep(state.stepIndex + 1),
      });
      return;
    }

    if (action === "submit") {
      const touched = markStepTouched(state.stepIndex);
      const errors = validateForm(state.form);
      if (Object.keys(errors).length > 0) {
        updateState({ errors, touched });
        return;
      }
      updateState({
        completed: true,
        submittedAt: new Date().toISOString(),
        errors,
        touched,
      });
      return;
    }

    if (action === "restart") {
      updateState({
        stepIndex: 0,
        form: { ...initialForm },
        errors: {},
        touched: {},
        completed: false,
        submittedAt: null,
        focusField: focusTargetForStep(0),
      });
    }
  });
}

// TODO 5: Initial render
render();
