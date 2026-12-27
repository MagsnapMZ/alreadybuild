(function () {
  const COPY = {
    en: {
      cta: "Pre-order / Customize",
      kicker: "BUY / PRE-ORDER / CUSTOMIZE",
      title: "Request a quote",
      lead: "China factory direct sourcing. Leave your email, quantity, and requirements. AB quotes, then you decide. No account required.",
      type: "Request type",
      kit: "Pre-order Ready Kit",
      custom: "Custom Modification",
      scratch: "Build from Scratch",
      email: "Email",
      quantity: "Quantity",
      notes: "Requirements / notes",
      notesPh: "Case, voltage, branding, BOM tweaks…",
      submit: "Send inquiry",
      sending: "Sending…",
      success: "Inquiry received. AB will quote by email.",
      error: "Could not send inquiry",
      badEmail: "Enter a valid email",
      badQty: "Quantity must be a whole number from 1 to 9999",
      licenseNc: "The original hardware / 3D files are non-commercial. This inquiry is for sourcing or build consultation, or for license-cleared collaboration — not unauthorized commercial resale.",
      licenseCheck: "Check the original license before any commercial use. This inquiry is for sourcing consultation, not a license grant.",
      privacy: "Zero login. We store your email and requirements only to quote this request.",
      close: "Close",
    },
    zh: {
      cta: "预购 / 定制",
      kicker: "购买 / 预购 / 定制",
      title: "提交询价",
      lead: "中国工厂直采。留下邮箱、数量和需求。AB 报价后再决定。无需注册。",
      type: "需求类型",
      kit: "预购成品套件",
      custom: "定制改款",
      scratch: "从零定制",
      email: "邮箱",
      quantity: "数量",
      notes: "需求 / 备注",
      notesPh: "外壳、电压、品牌标识、BOM 调整…",
      submit: "发送询价",
      sending: "发送中…",
      success: "询价已收到。AB 将通过邮件报价。",
      error: "询价发送失败",
      badEmail: "请输入有效邮箱",
      badQty: "数量须为 1 到 9999 的整数",
      licenseNc: "原作硬件 / 3D 文件为非商用许可。本次询价用于采购或打样咨询，或已获授权的合作，而非未经授权的商业转售。",
      licenseCheck: "商业使用前请核对原作许可。本次询价仅用于采购咨询，不构成授权。",
      privacy: "无需登录。我们仅保存邮箱和需求，用于本次报价。",
      close: "关闭",
    },
  };

  function langOf() {
    const htmlLang = (document.documentElement.lang || "").toLowerCase();
    if (htmlLang.startsWith("zh")) return "zh";
    const stored = (window.localStorage && localStorage.getItem("ab-lang")) || "";
    return stored === "zh" ? "zh" : "en";
  }

  function noticeKind(license, commercialOk) {
    const nc = /\b(?:cc[\s-]*)?by[\s-]*nc(?:[\s-]*sa|[\s-]*nd)?\b|non[\s-]*commercial|noncommercial|polyform\s+noncommercial|\bnc[\s-]*sa\b|\bnc[\s-]*nd\b/i;
    if (nc.test(String(license || ""))) return "nc";
    if (commercialOk === false || commercialOk === "false") return "check";
    return "";
  }

  function mount(button) {
    const project = {
      id: button.dataset.projectId,
      ab_id: button.dataset.abId,
      name: button.dataset.projectName,
      domain: button.dataset.domain || "Hardware",
      license: button.dataset.license || "",
      commercial_ok: button.dataset.commercialOk === "true",
    };
    button.addEventListener("click", () => open(project));
  }

  function open(project) {
    const t = COPY[langOf()] || COPY.en;
    const overlay = document.createElement("div");
    overlay.setAttribute("role", "dialog");
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(12,12,12,.55);display:grid;place-items:center;padding:20px;z-index:40";
    const kind = noticeKind(project.license, project.commercial_ok);
    overlay.innerHTML =
      '<form style="width:min(560px,100%);background:#fff;border-radius:20px;padding:22px;display:grid;gap:12px;max-height:92vh;overflow:auto;position:relative">' +
      '<p style="margin:0;font:12px/1.4 ui-monospace,monospace;letter-spacing:.12em;color:#ff4d00">' + t.kicker + "</p>" +
      "<h2 style='margin:0'>" + t.title + "</h2>" +
      "<p style='margin:0;color:#6b7280'>" + t.lead + "</p>" +
      "<p style='margin:0'><strong>" + project.ab_id + "</strong> · " + project.name + "</p>" +
      (kind === "nc" ? "<p style='margin:0;padding:10px;border:1px dashed #b45309;background:#fff7ed;color:#92400e;border-radius:10px'>" + t.licenseNc + "</p>" : "") +
      (kind === "check" ? "<p style='margin:0;padding:10px;border:1px dashed #d97706;background:#fffbeb;color:#92400e;border-radius:10px'>" + t.licenseCheck + "</p>" : "") +
      "<label>" + t.type +
      "<select name='request_type' required style='display:block;width:100%;margin-top:6px;padding:10px'>" +
      "<option value='preorder_kit'>" + t.kit + "</option>" +
      "<option value='custom_mod'>" + t.custom + "</option>" +
      "<option value='build_scratch'>" + t.scratch + "</option>" +
      "</select></label>" +
      "<label>" + t.email + "<input name='email' type='email' required style='display:block;width:100%;margin-top:6px;padding:10px'></label>" +
      "<label>" + t.quantity + "<input name='quantity' type='number' min='1' max='9999' value='1' required style='display:block;width:100%;margin-top:6px;padding:10px'></label>" +
      "<label>" + t.notes + "<textarea name='notes' rows='4' placeholder='" + t.notesPh + "' style='display:block;width:100%;margin-top:6px;padding:10px'></textarea></label>" +
      "<label style='position:absolute;left:-9999px' aria-hidden='true'>hp<input name='website' tabindex='-1' autocomplete='off'></label>" +
      "<p style='margin:0;color:#6b7280;font-size:13px'>" + t.privacy + "</p>" +
      "<p data-status style='margin:0'></p>" +
      "<div style='display:flex;gap:8px'><button type='submit'>" + t.submit + "</button><button type='button' data-close>" + t.close + "</button></div>" +
      "</form>";
    document.body.appendChild(overlay);
    const form = overlay.querySelector("form");
    const status = overlay.querySelector("[data-status]");
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) overlay.remove();
    });
    overlay.querySelector("[data-close]").addEventListener("click", () => overlay.remove());
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = form.email.value.trim();
      const quantity = Number(form.quantity.value);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = t.badEmail;
        return;
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9999) {
        status.textContent = t.badQty;
        return;
      }
      status.textContent = t.sending;
      try {
        const response = await fetch("/api/inquiry", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            project_id: project.id,
            ab_id: project.ab_id,
            project_name: project.name,
            domain: project.domain,
            license: project.license,
            commercial_ok: project.commercial_ok,
            request_type: form.request_type.value,
            email,
            quantity,
            notes: form.notes.value.trim(),
            website: form.website.value,
          }),
        });
        if (!response.ok) throw new Error();
        status.textContent = t.success;
        form.querySelector("[type=submit]").disabled = true;
      } catch {
        status.textContent = t.error;
      }
    });
  }

  document.querySelectorAll("[data-inquiry]").forEach(mount);
})();
