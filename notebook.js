/* Notebook with several formatted notes.
   Usage: <div class="notebook" id="l28-notebook"></div> */
(function () {
  const HIGHLIGHT = "rgb(255, 232, 138)";

  const TOOLS = [
    ["bold", "<b>B</b>", "Bold"],
    ["highlight", "🖍", "Highlight selected text"],
    ["insertUnorderedList", "•", "Bulleted list"],
  ];

  function button(label, title, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "nb-btn";
    b.innerHTML = label;
    b.title = title;
    b.setAttribute("aria-label", title);
    // keep the text selection while clicking a toolbar button
    b.addEventListener("mousedown", (e) => e.preventDefault());
    b.addEventListener("click", onClick);
    return b;
  }

  // Chrome jumps to the start of the line after making a list,
  // so remember how many characters were before the cursor.
  function keepCursor(editor, action) {
    const sel = getSelection();
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.setEnd(sel.focusNode, sel.focusOffset);
    let left = range.toString().length;
    action();
    if (!left) return;
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (left <= node.length) return sel.collapse(node, left);
      left -= node.length;
    }
  }

  // Delete confirmation in the same style as the site's other dialog
  function askDelete(onYes) {
    const dialog = document.createElement("dialog");
    dialog.className = "custom-dialog";
    dialog.innerHTML = `
      <form method="dialog" class="dialog-content">
        <h3>⚠️ Attention!</h3>
        <p>Do you really want to delete this note?</p>
        <div class="dialog-actions">
          <button value="no" autofocus>No</button>
          <button value="yes" class="nb-danger">Yes, delete</button>
        </div>
      </form>`;
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (dialog.returnValue === "yes") onYes();
    });
    document.body.append(dialog);
    dialog.showModal();
  }

  function init(root) {
    const pageId = location.pathname.replace(/[^a-zA-Z0-9]/g, "_");
    const key = `lms_notebook_${pageId}_${root.id}`;
    const list = document.createElement("div");
    const status = document.createElement("span");
    status.className = "nb-status";
    status.setAttribute("role", "status");

    let notes = load();

    function blank() {
      return { title: "", html: "" };
    }

    function load() {
      try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (Array.isArray(saved) && saved.length) return saved;
      } catch (e) {}
      // bring over text written in the old single textarea
      const note = blank();
      const old = localStorage.getItem(`lms_standalone_${pageId}_${root.id}`);
      if (old) {
        const tmp = document.createElement("div");
        tmp.textContent = old;
        note.html = tmp.innerHTML.replace(/\n/g, "<br>");
      }
      return [note];
    }

    function save() {
      try {
        localStorage.setItem(key, JSON.stringify(notes));
        status.textContent = "Saved ✓";
      } catch (e) {
        status.textContent = "Could not save. Download your notes.";
      }
    }

    function remove(i) {
      const n = notes[i];
      const erase = () => {
        notes.splice(notes.indexOf(n), 1);
        if (!notes.length) notes.push(blank());
        save();
        render();
      };
      // empty notes are deleted without asking
      if (n.title || n.html) askDelete(erase);
      else erase();
    }

    function card(note, i) {
      const el = document.createElement("div");
      el.className = "nb-note";

      const title = document.createElement("input");
      title.className = "nb-title";
      title.placeholder = "Title";
      title.setAttribute("aria-label", "Note title");
      title.value = note.title;
      title.addEventListener("input", () => {
        note.title = title.value;
        save();
      });

      const editor = document.createElement("div");
      editor.className = "nb-editor";
      editor.contentEditable = "true";
      editor.setAttribute("role", "textbox");
      editor.setAttribute("aria-multiline", "true");
      editor.setAttribute("aria-label", "Note text");
      editor.dataset.placeholder = "My notes...";
      editor.innerHTML = note.html;

      function changed() {
        const empty = !editor.textContent.trim() && !editor.querySelector("li");
        note.html = empty ? "" : editor.innerHTML;
        if (empty) editor.innerHTML = "";
        save();
      }
      editor.addEventListener("input", changed);

      // paste as clean text, without styles from other sites
      editor.addEventListener("paste", (e) => {
        e.preventDefault();
        const text = e.clipboardData.getData("text/plain");
        document.execCommand("insertText", false, text);
      });
      editor.addEventListener("drop", (e) => e.preventDefault());

      editor.addEventListener("keydown", (e) => {
        // stop page shortcuts (flashcards use Space and arrows)
        if (e.key !== "Escape") e.stopPropagation();
        const node = getSelection().anchorNode;
        const inList =
          node &&
          (node.nodeType === 1 ? node : node.parentElement).closest("li");
        if (e.key === "Tab" && inList) {
          e.preventDefault();
          document.execCommand(e.shiftKey ? "outdent" : "indent");
        }
      });

      function run(cmd) {
        if (!editor.contains(getSelection().anchorNode)) editor.focus();
        if (cmd === "highlight") {
          const on = document.queryCommandValue("backColor") === HIGHLIGHT;
          document.execCommand("styleWithCSS", false, true);
          document.execCommand(
            "hiliteColor",
            false,
            on ? "transparent" : HIGHLIGHT,
          );
          document.execCommand("styleWithCSS", false, false);
        } else if (cmd.startsWith("insert")) {
          keepCursor(editor, () => document.execCommand(cmd));
        } else {
          document.execCommand(cmd);
        }
        changed();
      }

      const tools = document.createElement("div");
      tools.className = "nb-tools";
      TOOLS.forEach(([cmd, label, name]) =>
        tools.append(button(label, name, () => run(cmd))),
      );
      tools.append(button("🗑", "Delete note", () => remove(i)));

      const head = document.createElement("div");
      head.className = "nb-head";
      head.append(title, tools);

      el.append(head, editor);
      return el;
    }

    function render() {
      list.replaceChildren(...notes.map(card));
    }

    function download() {
      const text = notes
        .map((n) => {
          const tmp = document.createElement("div");
          tmp.innerHTML = n.html
            .replace(/<li[^>]*>/g, "\n• ")
            .replace(/<br[^>]*>|<\/?(div|ul|ol)[^>]*>/g, "\n");
          const body = tmp.textContent.replace(/\n{2,}/g, "\n").trim();
          return `${n.title || "Note"}\n${body}`;
        })
        .join("\n\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
      a.download = "my-notes.txt";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }

    const actions = document.createElement("div");
    actions.className = "nb-actions";
    const add = button("＋ New note", "Add a new note", () => {
      notes.push(blank());
      save();
      render();
      list.lastElementChild.querySelector(".nb-title").focus();
    });
    add.classList.add("nb-add");
    actions.append(
      add,
      button("⬇ Download", "Download all notes as a text file", download),
      status,
    );

    root.replaceChildren(list, actions);
    render();
  }

  document.querySelectorAll(".notebook").forEach(init);
})();
