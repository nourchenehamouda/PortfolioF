class TerminalResume {
  constructor() {
    this.output = document.getElementById("output");
    this.input = document.getElementById("command-input");
    this.terminal = document.querySelector(".terminal");
    this.terminalContainer = document.querySelector(".terminal-container");
    this.contextMenu = document.querySelector(".context-menu");
    this.terminals = [{ input: this.input, history: [], historyIndex: -1 }];
    this.activeTerminal = 0;
    this.activeTerminalContent = null;
    this.resizing = null;

    // New properties for themes and game
    this.currentTheme = localStorage.getItem("theme") || "default";
    this.projects = [];
    this.skills = {};
    this.fileSystem = {};
    this.gameActive = false;
    this.gameHandler = null;

    // Initialize modals
    this.themeModal = document.getElementById("theme-modal");
    this.projectsModal = document.getElementById("projects-modal");
    this.skillsModal = document.getElementById("skills-modal");

    // Initialize theme selector
    this.themeToggle = document.getElementById("theme-toggle");

    this.setupEventListeners();
    this.loadProjects();
    this.loadSkills();
    this.setupFileSystem();
    this.init();
  }

  init() {
    // Apply saved theme
    this.handleThemeChange(this.currentTheme);

    // Set up modal close buttons
    document.querySelectorAll(".close-button").forEach((button) => {
      button.addEventListener("click", () => {
        this.closeModal(button.closest(".modal"));
      });
    });

    // Theme toggle
    this.themeToggle.addEventListener("click", () => {
      this.showModal(this.themeModal);
    });

    // Hide language toggle since we're removing that feature
    const languageToggle = document.getElementById("language-toggle");
    if (languageToggle && languageToggle.parentElement) {
      languageToggle.parentElement.style.display = "none";
    }

    // Theme selection
    document.querySelectorAll(".theme-option").forEach((option) => {
      option.addEventListener("click", () => {
        this.handleThemeChange(option.dataset.theme);
      });
    });

    this.printWelcomeMessage();
    this.input.focus();
    this.setupContextMenu();
  }

  setupContextMenu() {
    // Handle right-click on terminal content
    this.terminalContainer.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      const terminalContent = e.target.closest(".terminal-content");
      if (terminalContent) {
        this.activeTerminalContent = terminalContent;
        this.showContextMenu(e.clientX, e.clientY);
      }
    });

    // Hide context menu on click outside
    document.addEventListener("click", () => {
      this.contextMenu.classList.remove("active");
    });

    // Handle menu item clicks
    this.contextMenu.addEventListener("click", (e) => {
      const action = e.target.dataset.action;
      if (action) {
        this.handleContextMenuAction(action);
      }
    });
  }

  showContextMenu(x, y) {
    this.contextMenu.style.left = `${x}px`;
    this.contextMenu.style.top = `${y}px`;
    this.contextMenu.classList.add("active");

    // Show/hide close option based on whether this terminal can be closed
    const closeOption = this.contextMenu.querySelector(
      '[data-action="close-split"]'
    );
    const isMainTerminal =
      this.activeTerminalContent === this.terminalContainer.firstElementChild;
    closeOption.style.display = isMainTerminal ? "none" : "block";
  }

  handleContextMenuAction(action) {
    if (!this.activeTerminalContent) return;

    switch (action) {
      case "split-h":
        this.splitTerminal("horizontal", this.activeTerminalContent);
        break;
      case "split-v":
        this.splitTerminal("vertical", this.activeTerminalContent);
        break;
      case "close-split":
        this.closeSplit(this.activeTerminalContent);
        break;
    }
    this.contextMenu.classList.remove("active");
  }

  setupEventListeners() {
    // Global click handler for terminal focus
    this.terminalContainer.addEventListener("click", (e) => {
      const terminalContent = e.target.closest(".terminal-content");
      if (terminalContent) {
        const input = terminalContent.querySelector("input");
        if (input) {
          input.focus();
          this.activeTerminal = this.terminals.findIndex(
            (t) => t.input === input
          );
        }
      }
    });

    // Global keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      // Ctrl + Shift + H for horizontal split
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "h") {
        e.preventDefault();
        const activeContent =
          this.terminals[this.activeTerminal].input.closest(
            ".terminal-content"
          );
        if (activeContent) {
          this.splitTerminal("horizontal", activeContent);
        }
      }
      // Ctrl + Shift + V for vertical split
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "v") {
        e.preventDefault();
        const activeContent =
          this.terminals[this.activeTerminal].input.closest(
            ".terminal-content"
          );
        if (activeContent) {
          this.splitTerminal("vertical", activeContent);
        }
      }
    });

    // Setup initial input handlers
    this.setupInputHandlers(this.input);
  }

  setupInputHandlers(inputElement) {
    inputElement.addEventListener("keydown", (e) => {
      const terminal = this.terminals.find((t) => t.input === inputElement);
      if (!terminal) return;

      if (e.key === "Enter") {
        this.handleCommand(inputElement);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        this.navigateHistory("up", terminal);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        this.navigateHistory("down", terminal);
      } else if (e.key === "l" && e.ctrlKey) {
        // Handle Ctrl+L (clear screen)
        e.preventDefault();
        const outputElement = inputElement
          .closest(".terminal-content")
          .querySelector("[id^='output']");
        outputElement.innerHTML = "";
        this.printWelcomeMessage(outputElement);
      } else if (e.key === "Tab") {
        // Handle Tab completion
        e.preventDefault();
        this.handleTabCompletion(inputElement);
      }
    });
  }

  handleTabCompletion(inputElement) {
    const currentInput = inputElement.value.toLowerCase().trim();
    const commands = [
      "help",
      "about",
      "skills",
      "experience",
      "education",
      "contact",
      "clear",
      "projects",
      "whoami",
      "cat",
      "echo",
      "skills-visual",
      "game",
      "exit-game",
      "matrix",
      "stop-matrix",
      "weather",
      "calc",
      "calculate",
      "pdf",
    ];

    // Find matching commands
    const matches = commands.filter((cmd) => cmd.startsWith(currentInput));

    if (matches.length === 1) {
      // Single match - complete the command
      inputElement.value = matches[0];
    } else if (matches.length > 1 && currentInput) {
      // Multiple matches - show possibilities
      const outputElement = inputElement
        .closest(".terminal-content")
        .querySelector("[id^='output']");

      const matchesText = `\nPossible commands:\n${matches.join("  ")}`;
      this.printToOutput(outputElement, matchesText, "info");
    }
  }

  navigateHistory(direction, terminal) {
    if (
      direction === "up" &&
      terminal.historyIndex < terminal.history.length - 1
    ) {
      terminal.historyIndex++;
    } else if (direction === "down" && terminal.historyIndex > -1) {
      terminal.historyIndex--;
    }

    if (
      terminal.historyIndex >= 0 &&
      terminal.historyIndex < terminal.history.length
    ) {
      terminal.input.value =
        terminal.history[terminal.history.length - 1 - terminal.historyIndex];
    } else {
      terminal.input.value = "";
    }
  }

  splitTerminal(direction, sourceTerminal) {
    const parentContainer = sourceTerminal.parentElement;
    const isAlreadySplit = parentContainer.children.length > 1;
    const splitClass = direction === "horizontal" ? "split-h" : "split-v";

    // If parent is not split or split in different direction, create new container
    if (!isAlreadySplit || !parentContainer.classList.contains(splitClass)) {
      const newContainer = document.createElement("div");
      newContainer.className = `terminal-container ${splitClass}`;

      // Move source terminal to new container
      sourceTerminal.parentElement.insertBefore(newContainer, sourceTerminal);
      newContainer.appendChild(sourceTerminal);

      // Create new terminal in the container
      this.createNewTerminalContent(newContainer);
    } else {
      // Add new terminal to existing split container
      this.createNewTerminalContent(parentContainer);
    }
  }

  createNewTerminalContent(container) {
    const newContent = document.createElement("div");
    newContent.className = "terminal-content";
    const timestamp = Date.now();
    newContent.innerHTML = `
      <div id="output-${timestamp}" class="terminal-output"></div>
      <div class="input-line">
        <span class="prompt">➜</span>
        <input type="text" id="command-input-${timestamp}" class="command-input" />
      </div>
    `;

    // Add resize handle if not the last element
    if (container.children.length > 0) {
      const handle = document.createElement("div");
      handle.className = `resize-handle ${
        container.classList.contains("split-h") ? "horizontal" : "vertical"
      }`;
      container.lastElementChild.appendChild(handle);
      this.setupResizeHandle(handle);
    }

    container.appendChild(newContent);

    // Setup new input
    const newInput = newContent.querySelector(".command-input");
    this.setupInputHandlers(newInput);

    // Add to terminals array
    this.terminals.push({
      input: newInput,
      history: [],
      historyIndex: -1,
    });

    // Print welcome message in new terminal
    const newOutput = newContent.querySelector(`#output-${timestamp}`);
    this.printWelcomeMessage(newOutput);

    // Focus new terminal
    newInput.focus();
    this.activeTerminal = this.terminals.length - 1;
  }

  setupResizeHandle(handle) {
    const isHorizontal = handle.classList.contains("horizontal");

    const startResize = (e) => {
      e.preventDefault();
      this.resizing = {
        handle,
        startX: e.clientX,
        startY: e.clientY,
        parentContainer: handle.closest(".terminal-container"),
        element: handle.parentElement,
        initialSize: isHorizontal
          ? handle.parentElement.offsetWidth
          : handle.parentElement.offsetHeight,
      };

      document.addEventListener("mousemove", resize);
      document.addEventListener("mouseup", stopResize);
    };

    const resize = (e) => {
      if (!this.resizing) return;

      const { parentContainer, element, startX, startY, initialSize } =
        this.resizing;
      const containerRect = parentContainer.getBoundingClientRect();

      if (isHorizontal) {
        const deltaX = e.clientX - startX;
        const newWidth = initialSize + deltaX;
        const maxWidth = containerRect.width - 150; // Leave space for other splits

        if (newWidth >= 150 && newWidth <= maxWidth) {
          const percentage = (newWidth / containerRect.width) * 100;
          element.style.flex = "none";
          element.style.width = `${percentage}%`;
        }
      } else {
        const deltaY = e.clientY - startY;
        const newHeight = initialSize + deltaY;
        const maxHeight = containerRect.height - 100;

        if (newHeight >= 100 && newHeight <= maxHeight) {
          const percentage = (newHeight / containerRect.height) * 100;
          element.style.flex = "none";
          element.style.height = `${percentage}%`;
        }
      }
    };

    const stopResize = () => {
      this.resizing = null;
      document.removeEventListener("mousemove", resize);
      document.removeEventListener("mouseup", stopResize);
    };

    handle.addEventListener("mousedown", startResize);
  }

  printToOutput(outputElement, text, className = "", useTypewriter = false) {
    if (!text) {
      outputElement.innerHTML = "";
      return Promise.resolve();
    }

    const line = document.createElement("div");
    line.className = className;

    // Ensure consistent text formatting
    line.style.whiteSpace = "pre-wrap";
    line.style.marginBottom = "0.5rem";

    outputElement.appendChild(line);

    // Force scroll to bottom
    this.scrollToBottom(outputElement.closest(".terminal-content"));

    if (useTypewriter && !text.includes("<")) {
      // For plain text, use typewriter effect
      return this.typeText(line, text, 20);
    } else if (useTypewriter && text.includes("<")) {
      // For HTML content, use HTML typewriter
      return this.typeHTML(line, text, 20);
    } else {
      // No typewriter effect
      line.textContent = text;
      return Promise.resolve();
    }
  }

  scrollToBottom(terminalContent) {
    if (!terminalContent) return;

    // Only scroll if content is actually overflowing
    if (terminalContent.scrollHeight > terminalContent.clientHeight) {
      const currentScrollTop = terminalContent.scrollTop;
      const maxScroll =
        terminalContent.scrollHeight - terminalContent.clientHeight;

      // If we're not already at the bottom, scroll
      if (currentScrollTop < maxScroll) {
        terminalContent.scrollTop = maxScroll;

        // Use requestAnimationFrame to ensure scroll happens after render
        requestAnimationFrame(() => {
          terminalContent.scrollTop = maxScroll;
        });
      }
    }
  }

  handleCommand(inputElement) {
    const terminal = this.terminals.find((t) => t.input === inputElement);
    if (!terminal) return;

    const command = inputElement.value.trim().toLowerCase();
    const outputElement = inputElement
      .closest(".terminal-content")
      .querySelector("[id^='output']");

    this.printToOutput(outputElement, `➜ ${command}`, "command");
    terminal.history.push(command);
    terminal.historyIndex = -1;
    inputElement.value = "";

    // Parse command and arguments
    const [cmd, ...args] = command.split(" ");

    // Execute command
    switch (cmd) {
      case "help":
        this.showHelp(outputElement);
        break;
      case "about":
        this.showAbout(outputElement);
        break;
      case "experience":
        this.showExperience(outputElement);
        break;
      case "education":
        this.showEducation(outputElement);
        break;
      case "skills":
        this.showSkills(outputElement);
        break;
      case "contact":
        this.showContact(outputElement);
        break;
      case "whoami":
        this.printToOutput(outputElement, "Nourchene Hamouda — Full-Stack Developer", "info");
        break;
      case "cat":
        const file = args[0] ? args[0].toLowerCase() : "";
        if (file === "location.txt") {
          this.printToOutput(outputElement, "Tunisia\nISET Radès — Licence in Information Systems Development (DSI)\nTEK-UP University — Engineering Studies (ING-3)", "info");
        } else if (file === "stack.txt") {
          this.printToOutput(outputElement, "JavaScript · TypeScript · Java · Spring Boot · React · Next.js · Flutter · Dart · MongoDB · MySQL", "info");
        } else if (file === "status.txt") {
          this.printToOutput(outputElement, "✓ Open to internship, apprenticeship, and professional opportunities", "info");
        } else {
          this.printToOutput(outputElement, `cat: ${args[0] || ""}: No such file or directory`, "error");
        }
        break;
      case "echo":
        this.printToOutput(outputElement, args.join(" ").replace(/^["']|["']$/g, ""), "info");
        break;
      case "clear":
        outputElement.innerHTML = "";
        this.printWelcomeMessage(outputElement);
        break;
      case "projects":
        this.showProjects();
        break;
      case "skills-visual":
        this.showSkillsVisualization();
        break;
      case "game":
        this.initGame();
        break;
      case "pdf":
        this.generatePDF();
        break;
      case "linkedin-cover":
        this.generateLinkedInCover(outputElement);
        break;
      case "exit-game":
        this.endGame();
        this.printToOutput(outputElement, "Game exited.", "info");
        break;
      case "matrix":
        this.startMatrixEffect(outputElement);
        break;
      case "stop-matrix":
        this.stopMatrixEffect();
        this.printToOutput(outputElement, "Matrix effect stopped.", "info");
        break;
      case "weather":
        this.showWeather(args.join(" "), outputElement);
        break;
      case "calc":
      case "calculate":
        this.calculate(args.join(" "), outputElement);
        break;
      case "":
        break;
      default:
        this.printToOutput(
          outputElement,
          `Command not found: ${command}. Type 'help' for available commands.`,
          "error"
        );
    }

    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  printWelcomeMessage(outputElement = this.output) {
    const asciiArt = `███╗   ██╗ ██████╗ ██╗   ██╗██████╗  ██████╗██╗  ██╗███████╗███╗   ██╗███████╗
████╗  ██║██╔═══██╗██║   ██║██╔══██╗██╔════╝██║  ██║██╔════╝████╗  ██║██╔════╝
██╔██╗ ██║██║   ██║██║   ██║██████╔╝██║     ███████║█████╗  ██╔██╗ ██║█████╗  
██║╚██╗██║██║   ██║██║   ██║██╔══██╗██║     ██╔══██║██╔══╝  ██║╚██╗██║██╔══╝  
██║ ╚████║╚██████╔╝╚██████╔╝██║  ██║╚██████╗██║  ██║███████╗██║ ╚████║███████╗
╚═╝  ╚═══╝ ╚═════╝  ╚═════╝ ╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═══╝╚══════╝`;

    const divider = "─────────────────────────────────────────────────────────────────────────────";

    const welcome =
      this.wrapWithColor(asciiArt + "\n", "#d4843e") +
      this.wrapWithColor(divider + "\n", "#555555") +
      this.wrapWithColor(
        "                       Interactive Terminal Resume\n",
        "#888888"
      ) +
      this.wrapWithColor(
        "            Full Stack Developer • TEK-UP University (ING-3)\n",
        "#666666"
      ) +
      this.wrapWithColor(divider + "\n\n", "#555555") +
      this.wrapWithColor("Type ", "#666666") +
      this.wrapWithColor("'help'", "#87af87") +
      this.wrapWithColor(" to see available commands\n", "#666666") +
      this.wrapWithColor("Press ", "#666666") +
      this.wrapWithColor("'tab'", "#87af87") +
      this.wrapWithColor(" to auto-complete commands", "#666666");

    const helpDiv = document.createElement("div");
    helpDiv.innerHTML = welcome;
    outputElement.appendChild(helpDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  showHelp(outputElement = this.output) {
    const title = this.wrapWithColor("🚀 Available Commands\n\n", "#ffff00");

    const mainCommands =
      this.wrapWithColor("Main Commands:\n", "#00ffff") +
      this.wrapWithColor("• help", "#98fb98") +
      "       " +
      this.wrapWithColor("Show this help message\n", "#ffffff") +
      this.wrapWithColor("• about", "#98fb98") +
      "      " +
      this.wrapWithColor("Display my professional summary\n", "#ffffff") +
      this.wrapWithColor("• skills", "#98fb98") +
      "     " +
      this.wrapWithColor("View my technical expertise\n", "#ffffff") +
      this.wrapWithColor("• experience", "#98fb98") +
      " " +
      this.wrapWithColor("Show my work history\n", "#ffffff") +
      this.wrapWithColor("• education", "#98fb98") +
      "  " +
      this.wrapWithColor("View my educational background\n", "#ffffff") +
      this.wrapWithColor("• contact", "#98fb98") +
      "    " +
      this.wrapWithColor("Get my contact information\n", "#ffffff") +
      this.wrapWithColor("• clear", "#98fb98") +
      "      " +
      this.wrapWithColor("Clear the terminal screen\n", "#ffffff");

    const utilityCommands =
      "\n" +
      this.wrapWithColor("Utility Commands:\n", "#00ffff") +
      this.wrapWithColor("• projects", "#98fb98") +
      "   " +
      this.wrapWithColor("View my project showcase\n", "#ffffff") +
      this.wrapWithColor("• skills-visual", "#98fb98") +
      " " +
      this.wrapWithColor("Show skills visualization\n", "#ffffff") +
      this.wrapWithColor("• game", "#98fb98") +
      "      " +
      this.wrapWithColor("Play a mini-game\n", "#ffffff") +
      this.wrapWithColor("• matrix", "#98fb98") +
      "    " +
      this.wrapWithColor("Start Matrix digital rain effect\n", "#ffffff") +
      this.wrapWithColor("• weather", "#98fb98") +
      "   " +
      this.wrapWithColor("Check weather for a location\n", "#ffffff") +
      this.wrapWithColor("• calc", "#98fb98") +
      "      " +
      this.wrapWithColor("Calculate mathematical expressions\n", "#ffffff") +
      this.wrapWithColor("• pdf", "#98fb98") +
      "       " +
      this.wrapWithColor("Download resume as PDF\n", "#ffffff") +
      this.wrapWithColor("• linkedin-cover", "#98fb98") +
      " " +
      this.wrapWithColor("Generate LinkedIn cover image\n", "#ffffff");

    const shortcuts =
      "\n" +
      this.wrapWithColor("Shortcuts:\n", "#666666") +
      this.wrapWithColor("• ", "#666666") +
      this.wrapWithColor("↑/↓", "#666666") +
      "         " +
      this.wrapWithColor("Navigate command history\n", "#444444") +
      this.wrapWithColor("• ", "#666666") +
      this.wrapWithColor("Tab", "#666666") +
      "         " +
      this.wrapWithColor("Auto-complete commands\n", "#444444") +
      this.wrapWithColor("• ", "#666666") +
      this.wrapWithColor("Ctrl+L", "#666666") +
      "      " +
      this.wrapWithColor("Clear the screen\n", "#444444") +
      this.wrapWithColor("• ", "#666666") +
      this.wrapWithColor("Ctrl+Shift+H", "#666666") +
      " " +
      this.wrapWithColor("Split horizontally\n", "#444444") +
      this.wrapWithColor("• ", "#666666") +
      this.wrapWithColor("Ctrl+Shift+V", "#666666") +
      " " +
      this.wrapWithColor("Split vertically", "#444444");

    const help = title + mainCommands + utilityCommands + shortcuts;

    const helpDiv = document.createElement("div");
    helpDiv.innerHTML = help;
    outputElement.appendChild(helpDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  showAbout(outputElement = this.output) {
    const about = `<span style="color: #ff8c00; font-weight: bold;">✨ About Me</span>

${this.wrapWithColor(
  "┌─────────────────────────────────────────────────────────┐",
  "#ff8c00"
)}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor(
      "Nourchene Hamouda — Full Stack Developer &",
      "#ffffff"
    )}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor(
      "Engineering Student (ING-3) @ TEK-UP University.",
      "#ffffff"
    )}
${this.wrapWithColor(
  "└─────────────────────────────────────────────────────────┘",
  "#ff8c00"
)}

${this.wrapWithColor("⚡ Experience", "#ff8c00")}
${this.wrapWithColor(
  "   Building scalable web platforms, mobile apps & AI enterprise",
  "#ffffff"
)}
${this.wrapWithColor("   systems across Spring Boot, React, and Flutter.", "#ff8c00")}

${this.wrapWithColor("⚡ Education", "#ff8c00")}
${this.wrapWithColor(
  "   • Licence in Information Systems Development (DSI) @ ISET Radès",
  "#ffffff"
)}
${this.wrapWithColor(
  "   • Engineering Degree (ING-3, Ongoing) @ TEK-UP University",
  "#ffffff"
)}

${this.wrapWithColor("⚡ Flagship Project", "#ff8c00")}
${this.wrapWithColor(
  "   TelcoTrack: Multi-Platform Enterprise Management System",
  "#ffffff"
)}
${this.wrapWithColor("   (React web, Flutter mobile, Spring Boot API, AI expense analysis)", "#ffffff")}

${this.wrapWithColor("⚡ Track Record", "#ff8c00")}
${this.wrapWithColor(
  "   4 Internships · 7+ Projects · 6 Scrum Sprints · 3 Platforms",
  "#ffffff"
)}

${this.wrapWithColor(
  "╭───────────────────────────────────────────────────────╮",
  "#ff8c00"
)}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor(
      "Open to internships & professional opportunities!",
      "#ffffff"
    )} ${this.wrapWithColor("│", "#ff8c00")}
${this.wrapWithColor(
  "╰───────────────────────────────────────────────────────╯",
  "#ff8c00"
)}`;

    const aboutDiv = document.createElement("div");
    aboutDiv.innerHTML = about;
    outputElement.appendChild(aboutDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  // Helper method to wrap text with color
  wrapWithColor(text, color) {
    return `<span style="color: ${color}">${text}</span>`;
  }

  // Typewriter effect for terminal outputs
  typeText(element, text, speed = 30) {
    if (!element || !text) return Promise.resolve();

    return new Promise((resolve) => {
      let index = 0;
      element.textContent = "";
      element.style.display = "inline-block";

      const interval = setInterval(() => {
        if (index < text.length) {
          element.textContent += text.charAt(index);
          index++;
        } else {
          clearInterval(interval);
          resolve();
        }
      }, speed);
    });
  }

  // Apply typewriter effect to HTML content
  async typeHTML(element, html, speed = 30) {
    if (!element || !html) return Promise.resolve();

    // Create a temporary div to hold the HTML
    const temp = document.createElement("div");
    temp.innerHTML = html;

    // Get text nodes and elements in order
    const walker = document.createTreeWalker(
      temp,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      null,
      false
    );

    const nodes = [];
    let currentNode;
    while ((currentNode = walker.nextNode())) {
      nodes.push(currentNode);
    }

    // Clear the target element
    element.innerHTML = "";

    // Process each node
    for (const node of nodes) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        const span = document.createElement("span");
        element.appendChild(span);
        await this.typeText(span, node.textContent, speed);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(false);
        element.appendChild(clone);

        // If this is a style or has no children, just add it as is
        if (node.tagName === "STYLE" || !node.hasChildNodes()) {
          clone.innerHTML = node.innerHTML;
        }
      }
    }

    return Promise.resolve();
  }

  showExperience(outputElement = this.output) {
    const experience = `<span style="color: #ffff00; font-weight: bold;">💼 Professional Experience / Internships</span>

<span style="color: #00ffff;">TELCOTEC TUNISIE | Stage PFE — Full-Stack & Mobile Developer</span>
${this.wrapWithColor(
  "2026 · 6 Scrum Sprints | Ariana, Tunisia",
  "#ffffff"
)}
${this.wrapWithColor(
  "Multi-Platform Enterprise Management System (TelcoTrack)",
  "#98fb98"
)}

• ${this.wrapWithColor("Flagship PFE Platform", "#ffa07a")} - ${this.wrapWithColor(
      "React web dashboard, Flutter mobile app, and Spring Boot API.",
      "#ffffff"
    )}
• ${this.wrapWithColor("Real-Time & AI", "#ffa07a")} - ${this.wrapWithColor(
      "WebSocket/STOMP messaging, Firebase FCM, and GPT-4o-mini AI expense analysis.",
      "#ffffff"
    )}
• ${this.wrapWithColor("Fleet & Operations", "#ffa07a")} - ${this.wrapWithColor(
      "GPS tracking, Kanban boards, and automated PDF reporting (iText 7).",
      "#ffffff"
    )}

${this.wrapWithColor("Technologies used:", "#00ffff")} ${this.wrapWithColor(
      "React, Flutter, Dart, Spring Boot, Java, MongoDB Atlas, WebSocket, Firebase Admin, OpenRouter / GPT-4o-mini, Zod, TanStack Query",
      "#87cefa"
    )}

<span style="color: #00ffff;">CENTRE NATIONAL DE L’INFORMATIQUE (CNI) | Stage de perfectionnement</span>
${this.wrapWithColor(
  "Professional Internship | Tunis, Tunisia",
  "#ffffff"
)}

• ${this.wrapWithColor("GESTION DES PROJECTS", "#ffa07a")} - ${this.wrapWithColor(
      "Full-stack project and task management web application.",
      "#ffffff"
    )}
• ${this.wrapWithColor("Features & Security", "#ffa07a")} - ${this.wrapWithColor(
      "Kanban boards, role-based access control, documentation tracking, stats dashboard, and JWT-secured API.",
      "#ffffff"
    )}
• ${this.wrapWithColor("Deployment", "#ffa07a")} - ${this.wrapWithColor(
      "Configured and deployed live on Vercel.",
      "#ffffff"
    )}

${this.wrapWithColor("Technologies used:", "#00ffff")} ${this.wrapWithColor(
      "Next.js 16, React 19, TypeScript, Tailwind CSS v4, Spring Boot, JWT, jsPDF, MongoDB, Framer Motion",
      "#87cefa"
    )}

<span style="color: #00ffff;">SIPHAT | Stage — Développement Web</span>
${this.wrapWithColor(
  "Société des Industries Pharmaceutiques de Tunisie | Ben Arous, Tunisia",
  "#ffffff"
)}

• ${this.wrapWithColor("Web Application", "#ffa07a")} - ${this.wrapWithColor(
      "Developed a web-based registration application with structured UI.",
      "#ffffff"
    )}

${this.wrapWithColor("Technologies used:", "#00ffff")} ${this.wrapWithColor(
      "HTML5, CSS3, JavaScript",
      "#87cefa"
    )}

<span style="color: #00ffff;">MUNICIPALITÉ DE LA KASBAH | Stage d’initiation</span>
${this.wrapWithColor(
  "Informatique & Réseaux | La Kasbah, Tunis, Tunisia",
  "#ffffff"
)}

• ${this.wrapWithColor("Network Maintenance", "#ffa07a")} - ${this.wrapWithColor(
      "Replaced network cables, assisted with switch configuration, and resolved connectivity issues.",
      "#ffffff"
    )}
• ${this.wrapWithColor("Server Room", "#ffa07a")} - ${this.wrapWithColor(
      "Hardware maintenance and technical interventions in server rooms.",
      "#ffffff"
    )}`;;

    const experienceDiv = document.createElement("div");
    experienceDiv.innerHTML = experience;
    outputElement.appendChild(experienceDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  showEducation(outputElement = this.output) {
    const education = `<span style="color: #ff8c00; font-weight: bold;">🎓 Education</span>

${this.wrapWithColor(
  "┌──────────────────────────────────────────────────────────┐",
  "#ff8c00"
)}
${this.wrapWithColor("│", "#ff8c00")}${this.wrapWithColor(
      " Engineering Studies (ING-3)                              ",
      "#ffffff"
    )}${this.wrapWithColor("│", "#ff8c00")}
${this.wrapWithColor(
  "└──────────────────────────────────────────────────────────┘",
  "#ff8c00"
)}

${this.wrapWithColor("🏛️ Institution:", "#ff8c00")} ${this.wrapWithColor(
      "TEK-UP University",
      "#ffffff"
    )}
${this.wrapWithColor("📅 Status:", "#ff8c00")}      ${this.wrapWithColor(
      "Ongoing",
      "#ffffff"
    )}
${this.wrapWithColor("📍 Location:", "#ff8c00")}    ${this.wrapWithColor(
      "Tunisia",
      "#ffffff"
    )}

${this.wrapWithColor(
  "┌──────────────────────────────────────────────────────────┐",
  "#ff8c00"
)}
${this.wrapWithColor("│", "#ff8c00")}${this.wrapWithColor(
      " Licence in Information Systems Development (DSI)         ",
      "#ffffff"
    )}${this.wrapWithColor("│", "#ff8c00")}
${this.wrapWithColor(
  "└──────────────────────────────────────────────────────────┘",
  "#ff8c00"
)}

${this.wrapWithColor("🏛️ Institution:", "#ff8c00")} ${this.wrapWithColor(
      "ISET Radès",
      "#ffffff"
    )}
${this.wrapWithColor("📅 Graduated:", "#ff8c00")}   ${this.wrapWithColor(
      "2026",
      "#ffffff"
    )}
${this.wrapWithColor("📍 Location:", "#ff8c00")}    ${this.wrapWithColor(
      "Radès, Tunisia",
      "#ffffff"
    )}

${this.wrapWithColor(
  "╭──────────────────────────────────────────────────────────╮",
  "#ff8c00"
)}
${this.wrapWithColor("│", "#ff8c00")}${this.wrapWithColor(
      " Foundation of my full-stack & mobile engineering journey ",
      "#ffffff"
    )}${this.wrapWithColor("│", "#ff8c00")}
${this.wrapWithColor(
  "╰──────────────────────────────────────────────────────────╯",
  "#ff8c00"
)}`;

    const educationDiv = document.createElement("div");
    educationDiv.innerHTML = education;
    outputElement.appendChild(educationDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  showSkills(outputElement = this.output) {
    const skills = `<span style="color: #ffff00; font-weight: bold;">🛠️ TECHNICAL SKILLS</span>

${this.wrapWithColor("Languages:", "#00ffff")}
• ${this.wrapWithColor("Java", "#ffffff")}  • ${this.wrapWithColor("JavaScript", "#ffffff")}  • ${this.wrapWithColor("TypeScript", "#ffffff")}  • ${this.wrapWithColor("Python", "#ffffff")}
• ${this.wrapWithColor("Kotlin", "#ffffff")}  • ${this.wrapWithColor("Dart", "#ffffff")}  • ${this.wrapWithColor("PHP 8", "#ffffff")}  • ${this.wrapWithColor("C", "#ffffff")}  • ${this.wrapWithColor("SQL", "#ffffff")}  • ${this.wrapWithColor("HTML5 / CSS3", "#ffffff")}

${this.wrapWithColor("Frontend:", "#00ffff")}
• ${this.wrapWithColor("Next.js", "#ffffff")}  • ${this.wrapWithColor("React.js", "#ffffff")}  • ${this.wrapWithColor("Angular 21", "#ffffff")}  • ${this.wrapWithColor("Tailwind CSS", "#ffffff")}
• ${this.wrapWithColor("TanStack Query", "#ffffff")}  • ${this.wrapWithColor("Zod", "#ffffff")}  • ${this.wrapWithColor("React Hook Form", "#ffffff")}  • ${this.wrapWithColor("Framer Motion", "#ffffff")}
• ${this.wrapWithColor("Material UI", "#ffffff")}

${this.wrapWithColor("Backend:", "#00ffff")}
• ${this.wrapWithColor("Spring Boot", "#ffffff")}  • ${this.wrapWithColor("RESTful APIs", "#ffffff")}  • ${this.wrapWithColor("JWT / Spring Security", "#ffffff")}
• ${this.wrapWithColor("WebSocket / STOMP", "#ffffff")}  • ${this.wrapWithColor("FastAPI", "#ffffff")}  • ${this.wrapWithColor("Java EE", "#ffffff")}
• ${this.wrapWithColor("JPA / Hibernate", "#ffffff")}  • ${this.wrapWithColor("Symfony 7", "#ffffff")}  • ${this.wrapWithColor("MVC / SOA / SOAP", "#ffffff")}

${this.wrapWithColor("Mobile:", "#00ffff")}
• ${this.wrapWithColor("Flutter", "#ffffff")}  • ${this.wrapWithColor("Dart", "#ffffff")}  • ${this.wrapWithColor("Kotlin", "#ffffff")}  • ${this.wrapWithColor("React Native", "#ffffff")}
• ${this.wrapWithColor("Firebase (FCM)", "#ffffff")}  • ${this.wrapWithColor("Provider", "#ffffff")}  • ${this.wrapWithColor("Dio", "#ffffff")}

${this.wrapWithColor("Databases:", "#00ffff")}
• ${this.wrapWithColor("MongoDB", "#ffffff")}  • ${this.wrapWithColor("MySQL", "#ffffff")}  • ${this.wrapWithColor("Oracle", "#ffffff")}  • ${this.wrapWithColor("Microsoft SQL Server", "#ffffff")}

${this.wrapWithColor("AI & Data Science:", "#00ffff")}
• ${this.wrapWithColor("Machine Learning", "#ffffff")}  • ${this.wrapWithColor("Scikit-learn", "#ffffff")}  • ${this.wrapWithColor("Pandas / NumPy", "#ffffff")}
• ${this.wrapWithColor("OpenRouter / GPT-4o", "#ffffff")}  • ${this.wrapWithColor("Power BI", "#ffffff")}  • ${this.wrapWithColor("ETL Pipelines", "#ffffff")}  • ${this.wrapWithColor("Star Schema / DWH", "#ffffff")}

${this.wrapWithColor("Tools & DevOps:", "#00ffff")}
• ${this.wrapWithColor("Git / GitHub", "#ffffff")}  • ${this.wrapWithColor("Docker", "#ffffff")}  • ${this.wrapWithColor("Vercel / Render", "#ffffff")}  • ${this.wrapWithColor("Linux / Ubuntu", "#ffffff")}
• ${this.wrapWithColor("VS Code", "#ffffff")}  • ${this.wrapWithColor("Android Studio", "#ffffff")}  • ${this.wrapWithColor("VirtualBox", "#ffffff")}

${this.wrapWithColor("Methodologies:", "#00ffff")}
• ${this.wrapWithColor("Agile / Scrum", "#ffffff")}  • ${this.wrapWithColor("QA & Testing", "#ffffff")}  • ${this.wrapWithColor("Requirements Analysis", "#ffffff")}  • ${this.wrapWithColor("AI Integration", "#ffffff")}`;

    const skillsDiv = document.createElement("div");
    skillsDiv.innerHTML = skills;
    outputElement.appendChild(skillsDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  showContact(outputElement = this.output) {
    const contact = `<span style="color: #ff8c00; font-weight: bold;">📫 Contact Information</span>

${this.wrapWithColor("┌────────────────────────────────────────┐", "#ff8c00")}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor(
      "Open to internship & professional opportunities!",
      "#ffffff"
    )} ${this.wrapWithColor("│", "#ff8c00")}
${this.wrapWithColor("└────────────────────────────────────────┘", "#ff8c00")}

${this.wrapWithColor("⚡", "#ff8c00")}  ${this.wrapWithColor(
      "Github:",
      "#ff8c00"
    )} ${this.wrapWithColor(
      '<a href="https://github.com/nourchenehamouda" target="_blank" style="color: #ffffff; text-decoration: none;">github.com/nourchenehamouda</a>',
      "#ffffff"
    )}

${this.wrapWithColor("💼", "#ff8c00")}  ${this.wrapWithColor(
      "LinkedIn:",
      "#ff8c00"
    )} ${this.wrapWithColor(
      '<a href="https://www.linkedin.com/in/nourchene-hamouda-33b89842a/" target="_blank" style="color: #ffffff; text-decoration: none;">linkedin.com/in/nourchene-hamouda</a>',
      "#ffffff"
    )}

${this.wrapWithColor("📍", "#ff8c00")}  ${this.wrapWithColor(
      "Location:",
      "#ff8c00"
    )} ${this.wrapWithColor("Tunisia", "#ffffff")}

${this.wrapWithColor("╭────────────────────────────────────────╮", "#ff8c00")}
${this.wrapWithColor("│", "#ff8c00")} ${this.wrapWithColor(
      "Feel free to reach out for opportunities! ",
      "#ffffff"
    )} ${this.wrapWithColor("│", "#ff8c00")}
${this.wrapWithColor("╰────────────────────────────────────────╯", "#ff8c00")}`;

    const contactDiv = document.createElement("div");
    contactDiv.innerHTML = contact;
    outputElement.appendChild(contactDiv);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  closeSplit(terminalContent) {
    const container = terminalContent.parentElement;
    const input = terminalContent.querySelector("input");

    // Remove from terminals array
    const terminalIndex = this.terminals.findIndex((t) => t.input === input);
    if (terminalIndex > -1) {
      this.terminals.splice(terminalIndex, 1);
    }

    // Remove the terminal content
    terminalContent.remove();

    // If container is empty or has only one child, move remaining content up
    if (
      container.children.length <= 1 &&
      container !== this.terminalContainer
    ) {
      if (container.children.length === 1) {
        const remainingContent = container.firstElementChild;
        container.parentElement.insertBefore(remainingContent, container);
      }
      container.remove();
    }

    // Focus the previous terminal
    if (this.terminals.length > 0) {
      const newActiveIndex = Math.min(terminalIndex, this.terminals.length - 1);
      this.terminals[newActiveIndex].input.focus();
      this.activeTerminal = newActiveIndex;
    }
  }

  loadProjects() {
    this.projects = [
      {
        title: "TelcoTrack — Enterprise Management System",
        description: "PFE project: React web dashboard, Flutter mobile app, Spring Boot API, real-time WebSocket, Firebase FCM, GPT-4o-mini AI expense analysis, GPS tracking, Kanban boards, PDF reporting. 6 Scrum sprints.",
        image: "",
        technologies: ["React", "Flutter", "Spring Boot", "MongoDB Atlas", "WebSocket", "OpenRouter / GPT-4o-mini", "Firebase"],
        demo: "https://github.com/nourchenehamouda",
        repo: "https://github.com/nourchenehamouda",
      },
      {
        title: "GESTION DES PROJECTS — CNI Internship",
        description: "Full-stack project & task management app with Kanban boards, role-based access control, JWT API, PDF export, stats dashboard. Deployed on Vercel.",
        image: "",
        technologies: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "Spring Boot", "MongoDB", "JWT"],
        demo: "https://github.com/nourchenehamouda",
        repo: "https://github.com/nourchenehamouda",
      },
      {
        title: "LUXE WEAR — E-Commerce Platform",
        description: "Premium e-commerce platform with an intelligent AI chatbot providing 24/7 customer assistance.",
        image: "",
        technologies: ["Next.js", "Spring Boot", "AI Chatbot"],
        demo: "https://github.com/nourchenehamouda",
        repo: "https://github.com/nourchenehamouda",
      },
      {
        title: "MediBot — Medical Triage Chatbot",
        description: "Bilingual medical triage chatbot using FastAPI, MongoDB, and ML models (SVM, KNN, MLP) for intent classification and symptom triage.",
        image: "",
        technologies: ["Python", "FastAPI", "MongoDB", "Scikit-learn", "ML"],
        demo: "https://github.com/nourchenehamouda",
        repo: "https://github.com/nourchenehamouda",
      },
    ];
  }

  loadSkills() {
    this.skills = {
      frontend: {
        "Next.js": 90,
        "React.js": 90,
        "Angular 21": 75,
        "Tailwind CSS": 85,
      },
      backend: {
        "Spring Boot": 90,
        "FastAPI": 80,
        "JPA / Hibernate": 85,
        "WebSocket / STOMP": 80,
      },
      mobile: {
        "Flutter / Dart": 88,
        "React Native": 75,
        "Firebase": 80,
      },
      databases: {
        MongoDB: 90,
        MySQL: 85,
        Oracle: 75,
        "SQL Server": 75,
      },
      "AI & Data": {
        "Scikit-learn / ML": 78,
        "OpenRouter / GPT-4o": 82,
        "Power BI": 75,
        "ETL / DWH": 72,
      },
    };
  }

  setupFileSystem() {
    this.fileSystem = {
      resume: {
        type: "directory",
        contents: {
          "about.txt": { type: "file", content: "About me..." },
          "skills.md": { type: "file", content: "# Skills..." },
          projects: {
            type: "directory",
            contents: {
              "project1.md": { type: "file", content: "Project 1 details..." },
            },
          },
        },
      },
    };
  }

  // Theme handling
  handleThemeChange(theme) {
    this.terminal.className = `terminal theme-${theme}`;
    localStorage.setItem("theme", theme);
    this.currentTheme = theme;
    this.closeModal(this.themeModal);
  }

  // Modal handling
  showModal(modal) {
    modal.classList.add("active");
  }

  closeModal(modal) {
    modal.classList.remove("active");
  }

  // Projects showcase
  showProjects() {
    const container = this.projectsModal.querySelector(".projects-container");
    container.innerHTML = this.projects
      .map(
        (project) => `
      <div class="project-card">
        <img src="${project.image}" alt="${
          project.title
        }" class="project-image">
        <div class="project-details">
          <h3 class="project-title">${project.title}</h3>
          <p class="project-description">${project.description}</p>
          <div class="project-tech">
            ${project.technologies
              .map(
                (tech) => `
              <span class="tech-tag">${tech}</span>
            `
              )
              .join("")}
          </div>
          <div class="project-links">
            <a href="${project.demo}" class="project-link" target="_blank">
              <i class="fas fa-external-link-alt"></i> Demo
            </a>
            <a href="${project.repo}" class="project-link" target="_blank">
              <i class="fab fa-github"></i> Repository
            </a>
          </div>
        </div>
      </div>
    `
      )
      .join("");
    this.showModal(this.projectsModal);
  }

  // Skills visualization
  showSkillsVisualization() {
    const container = this.skillsModal.querySelector(".skills-container");
    container.innerHTML = Object.entries(this.skills)
      .map(
        ([category, skills]) => `
      <div class="skill-category">
        <h3 class="skill-category-title">${category}</h3>
        <div class="skill-bars">
          ${Object.entries(skills)
            .map(
              ([skill, level]) => `
            <div class="skill-item">
              <div class="skill-info">
                <span class="skill-name">${skill}</span>
                <span class="skill-level">${level}%</span>
              </div>
              <div class="skill-progress">
                <div class="skill-progress-bar" style="width: ${level}%"></div>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `
      )
      .join("");
    this.showModal(this.skillsModal);
  }

  // File explorer
  navigateFileSystem(path) {
    const parts = path.split("/").filter(Boolean);
    let current = this.fileSystem;
    for (const part of parts) {
      if (current.type !== "directory" || !current.contents[part]) {
        return null;
      }
      current = current.contents[part];
    }
    return current;
  }

  // PDF Generation — opens a styled print window
  async generatePDF() {
    const outputElement = this.terminals[this.activeTerminal].input
      .closest(".terminal-content")
      .querySelector("[id^='output']");
    this.printToOutput(outputElement, "Generating PDF resume...", "info");

    setTimeout(() => {
      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        this.printToOutput(outputElement, "⚠ Popup blocked. Please allow popups and try again.", "error");
        return;
      }

      printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Nourchene Hamouda — Resume</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #111; padding: 36px 48px; font-size: 13px; line-height: 1.5; }
    h1 { font-size: 26px; font-weight: 700; letter-spacing: 1px; }
    h2 { font-size: 13px; font-weight: 400; color: #444; margin-bottom: 2px; }
    .tagline { color: #555; font-size: 12px; margin-top: 4px; }
    .divider { border: none; border-top: 2px solid #111; margin: 10px 0; }
    .thin-divider { border: none; border-top: 1px solid #ddd; margin: 8px 0; }
    .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #222; margin: 14px 0 6px 0; }
    .row { display: flex; gap: 20px; }
    .col-left { flex: 1.6; }
    .col-right { flex: 1; padding-left: 20px; border-left: 1px solid #ddd; }
    .item { margin-bottom: 10px; }
    .item-title { font-weight: 700; font-size: 13px; }
    .item-sub { color: #555; font-size: 11px; }
    .item-desc { font-size: 12px; margin-top: 2px; }
    .tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
    .tag { background: #f0f0f0; border: 1px solid #ccc; border-radius: 3px; padding: 1px 7px; font-size: 10px; }
    .contact-line { font-size: 11px; color: #333; margin-bottom: 2px; }
    .contact-line a { color: #222; text-decoration: none; }
    ul { padding-left: 16px; }
    ul li { font-size: 12px; margin-bottom: 2px; }
    @media print { body { padding: 20px 30px; } }
  </style>
</head>
<body>
  <h1>NOURCHENE HAMOUDA</h1>
  <h2>Full-Stack Developer · Engineering Student — TEK-UP University (ING-3)</h2>
  <p class="tagline">Tunisia &nbsp;|&nbsp; <a href="https://github.com/nourchenehamouda">github.com/nourchenehamouda</a> &nbsp;|&nbsp; <a href="https://www.linkedin.com/in/nourchene-hamouda-33b89842a/">linkedin.com/in/nourchene-hamouda</a></p>
  <hr class="divider">

  <div class="row">
    <div class="col-left">

      <div class="section-title">About</div>
      <p style="font-size:12px;">I build complete digital products — from robust, secure backends to polished responsive frontends and cross-platform mobile apps. Completed a Licence in Information Systems Development (DSI) at ISET Radès; currently pursuing an Engineering degree (ING-3) at TEK-UP University. Creator of TelcoTrack, a multi-platform enterprise system built across 6 Scrum sprints.</p>
      <hr class="thin-divider">

      <div class="section-title">Experience &amp; Internships</div>

      <div class="item">
        <div class="item-title">Stage PFE — Full-Stack &amp; Mobile Developer · Telcotec Tunisie</div>
        <div class="item-sub">2026 · 6 Scrum Sprints · Ariana, Tunisia</div>
        <div class="item-desc"><strong>TelcoTrack</strong>: React web dashboard, Flutter mobile, Spring Boot API, WebSocket/STOMP, Firebase FCM, GPT-4o-mini AI expense analysis, GPS tracking, Kanban, iText 7 PDF reporting.</div>
        <div class="tags"><span class="tag">React</span><span class="tag">Flutter</span><span class="tag">Spring Boot</span><span class="tag">MongoDB Atlas</span><span class="tag">WebSocket</span><span class="tag">GPT-4o-mini</span><span class="tag">Firebase</span></div>
      </div>

      <div class="item">
        <div class="item-title">Stage de perfectionnement · Centre National de l'Informatique (CNI)</div>
        <div class="item-sub">Web Development Internship · Tunis, Tunisia</div>
        <div class="item-desc">Full-stack project management app: Kanban, RBAC, JWT API, PDF export, stats dashboard. Deployed on Vercel.</div>
        <div class="tags"><span class="tag">Next.js 16</span><span class="tag">React 19</span><span class="tag">TypeScript</span><span class="tag">Tailwind CSS</span><span class="tag">Spring Boot</span><span class="tag">MongoDB</span></div>
      </div>

      <div class="item">
        <div class="item-title">Stage — Développement Web · SIPHAT</div>
        <div class="item-sub">Ben Arous, Tunisia</div>
        <div class="item-desc">Developed a web-based registration application.</div>
        <div class="tags"><span class="tag">HTML5</span><span class="tag">CSS3</span><span class="tag">JavaScript</span></div>
      </div>

      <div class="item">
        <div class="item-title">Stage d'initiation — Informatique &amp; Réseaux · Municipalité de la Kasbah</div>
        <div class="item-sub">Tunis, Tunisia</div>
        <div class="item-desc">Network cable replacement, switch configuration, server room hardware maintenance.</div>
      </div>
      <hr class="thin-divider">

      <div class="section-title">Featured Projects</div>
      <div class="item">
        <div class="item-title">🛍 LUXE WEAR</div>
        <div class="item-desc">Premium e-commerce platform with AI chatbot.</div>
        <div class="tags"><span class="tag">Next.js</span><span class="tag">Spring Boot</span><span class="tag">AI Chatbot</span></div>
      </div>
      <div class="item">
        <div class="item-title">💊 CARELINK</div>
        <div class="item-desc">Cosmetics aggregation platform with scraping, price history &amp; alerts.</div>
        <div class="tags"><span class="tag">Symfony 7</span><span class="tag">PHP 8</span><span class="tag">Web Scraping</span></div>
      </div>
      <div class="item">
        <div class="item-title">🤖 MediBot</div>
        <div class="item-desc">Bilingual medical triage chatbot using FastAPI &amp; ML (SVM, KNN, MLP).</div>
        <div class="tags"><span class="tag">Python</span><span class="tag">FastAPI</span><span class="tag">MongoDB</span><span class="tag">Scikit-learn</span></div>
      </div>
      <div class="item">
        <div class="item-title">📊 BEAUTY SHOP BI</div>
        <div class="item-desc">Data Warehouse with Star Schema, ETL processes, Oracle DB, Power BI dashboards.</div>
        <div class="tags"><span class="tag">Oracle</span><span class="tag">Power BI</span><span class="tag">ETL</span></div>
      </div>

    </div>
    <div class="col-right">

      <div class="section-title">Education</div>
      <div class="item">
        <div class="item-title">Engineering Studies (ING-3)</div>
        <div class="item-sub">TEK-UP University — Ongoing</div>
        <div class="item-sub">Tunisia</div>
      </div>
      <div class="item">
        <div class="item-title">Licence — Information Systems Development (DSI)</div>
        <div class="item-sub">ISET Radès — Graduated 2026</div>
        <div class="item-sub">Radès, Tunisia</div>
      </div>
      <hr class="thin-divider">

      <div class="section-title">Languages</div>
      <div class="item">
        <ul>
          <li>Arabic — Native</li>
          <li>French — Fluent</li>
          <li>English — Intermediate</li>
        </ul>
      </div>
      <hr class="thin-divider">

      <div class="section-title">Tech Stack</div>
      <div class="item">
        <div style="font-size:11px; font-weight:700; margin-bottom:3px;">Languages</div>
        <div class="tags"><span class="tag">Java</span><span class="tag">JavaScript</span><span class="tag">TypeScript</span><span class="tag">Python</span><span class="tag">Kotlin</span><span class="tag">Dart</span><span class="tag">PHP 8</span><span class="tag">SQL</span></div>
      </div>
      <div class="item">
        <div style="font-size:11px; font-weight:700; margin-bottom:3px;">Frontend</div>
        <div class="tags"><span class="tag">Next.js</span><span class="tag">React.js</span><span class="tag">Angular 21</span><span class="tag">Tailwind CSS</span><span class="tag">Material UI</span></div>
      </div>
      <div class="item">
        <div style="font-size:11px; font-weight:700; margin-bottom:3px;">Backend</div>
        <div class="tags"><span class="tag">Spring Boot</span><span class="tag">FastAPI</span><span class="tag">JWT</span><span class="tag">WebSocket</span><span class="tag">Symfony 7</span></div>
      </div>
      <div class="item">
        <div style="font-size:11px; font-weight:700; margin-bottom:3px;">Mobile</div>
        <div class="tags"><span class="tag">Flutter</span><span class="tag">React Native</span><span class="tag">Firebase</span></div>
      </div>
      <div class="item">
        <div style="font-size:11px; font-weight:700; margin-bottom:3px;">Databases</div>
        <div class="tags"><span class="tag">MongoDB</span><span class="tag">MySQL</span><span class="tag">Oracle</span><span class="tag">SQL Server</span></div>
      </div>
      <div class="item">
        <div style="font-size:11px; font-weight:700; margin-bottom:3px;">AI &amp; Data</div>
        <div class="tags"><span class="tag">Scikit-learn</span><span class="tag">GPT-4o</span><span class="tag">Power BI</span><span class="tag">ETL</span></div>
      </div>
      <div class="item">
        <div style="font-size:11px; font-weight:700; margin-bottom:3px;">DevOps &amp; Tools</div>
        <div class="tags"><span class="tag">Git</span><span class="tag">Docker</span><span class="tag">Vercel</span><span class="tag">Linux</span><span class="tag">VS Code</span></div>
      </div>
      <hr class="thin-divider">

      <div class="section-title">Stats</div>
      <ul>
        <li>4 Professional Internships</li>
        <li>7+ Projects</li>
        <li>6 Scrum Sprints (PFE)</li>
        <li>3 Platforms (Web / Mobile / AI)</li>
      </ul>

    </div>
  </div>

  <script>window.onload = () => { window.print(); }<\/script>
</body>
</html>`);
      printWindow.document.close();
      this.printToOutput(outputElement, "✓ PDF resume opened in a new window. Use Ctrl+P / ⌘+P to save as PDF.", "info");
    }, 600);
  }

  // Mini-game - Snake game with p5.js
  initGame() {
    // Clean up any existing game
    this.endGame();

    // Start new game
    this.gameActive = true;

    const outputElement = this.terminals[this.activeTerminal].input
      .closest(".terminal-content")
      .querySelector("[id^='output']");

    const gameContainer = document.createElement("div");
    gameContainer.className = "game-container";
    gameContainer.id = "snake-game-container";
    gameContainer.innerHTML = `
      <div class="game-instructions">
        <p>Snake Game: Use arrow keys to move.</p>
        <p>Press P to pause, SPACE to restart, ESC to exit.</p>
      </div>
      <div id="snake-game-score">Score: 0</div>
      <div id="snake-game-canvas"></div>
    `;

    outputElement.appendChild(gameContainer);

    // Initialize p5.js snake game
    this.initSnakeGame();

    // Scroll to make sure game is visible
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  endGame() {
    if (!this.gameActive) return;

    this.gameActive = false;

    // Remove event listener if it exists
    if (this.gameHandler) {
      document.removeEventListener("keydown", this.gameHandler);
      this.gameHandler = null;
    }

    // Remove p5.js instance if it exists
    if (this.p5Instance) {
      this.p5Instance.remove();
      this.p5Instance = null;
    }

    // Remove game container if it exists
    const gameContainer = document.getElementById("snake-game-container");
    if (gameContainer) {
      gameContainer.remove();
    }
  }

  initSnakeGame() {
    const sketch = (p) => {
      // Game variables
      const gridSize = 20;
      const canvasWidth = 400;
      const canvasHeight = 300;
      let snake = [];
      let food;
      let direction = { x: 1, y: 0 };
      let nextDirection = { x: 1, y: 0 };
      let score = 0;
      let gameOver = false;
      let frameRate = 10;
      let isPaused = false;

      p.setup = () => {
        const canvas = p.createCanvas(canvasWidth, canvasHeight);
        canvas.parent("snake-game-canvas");
        p.frameRate(frameRate);
        resetGame();
      };

      p.draw = () => {
        p.background(0);

        if (isPaused) {
          drawGrid();
          p.fill(255);
          p.textSize(24);
          p.textAlign(p.CENTER, p.CENTER);
          p.text("PAUSED", canvasWidth / 2, canvasHeight / 2);
          p.textSize(16);
          p.text("Press P to resume", canvasWidth / 2, canvasHeight / 2 + 30);
          return;
        }

        if (gameOver) {
          drawGrid();
          p.fill(255, 0, 0);
          p.textSize(24);
          p.textAlign(p.CENTER, p.CENTER);
          p.text("Game Over!", canvasWidth / 2, canvasHeight / 2 - 20);
          p.textSize(16);
          p.text(`Score: ${score}`, canvasWidth / 2, canvasHeight / 2 + 20);
          p.text(
            "Press SPACE to restart",
            canvasWidth / 2,
            canvasHeight / 2 + 50
          );
          return;
        }

        // Update game state
        direction = nextDirection;
        moveSnake();
        checkCollision();
        checkFood();

        // Draw game
        drawGrid();
        drawSnake();
        drawFood();
        updateScore();
      };

      p.keyPressed = () => {
        if (p.keyCode === 80) {
          // P key for pause
          isPaused = !isPaused;
          return false;
        }

        if (isPaused) return false;

        if (p.keyCode === p.UP_ARROW && direction.y !== 1) {
          nextDirection = { x: 0, y: -1 };
        } else if (p.keyCode === p.DOWN_ARROW && direction.y !== -1) {
          nextDirection = { x: 0, y: 1 };
        } else if (p.keyCode === p.LEFT_ARROW && direction.x !== 1) {
          nextDirection = { x: -1, y: 0 };
        } else if (p.keyCode === p.RIGHT_ARROW && direction.x !== -1) {
          nextDirection = { x: 1, y: 0 };
        } else if (p.keyCode === 32 && gameOver) {
          // SPACE to restart
          resetGame();
        } else if (p.keyCode === 27) {
          // ESC to exit
          this.endGame();
        }

        // Prevent default behavior for arrow keys
        if (
          [
            p.UP_ARROW,
            p.DOWN_ARROW,
            p.LEFT_ARROW,
            p.RIGHT_ARROW,
            32,
            27,
            80,
          ].includes(p.keyCode)
        ) {
          return false;
        }
      };

      function resetGame() {
        snake = [
          { x: 5, y: 5 },
          { x: 4, y: 5 },
          { x: 3, y: 5 },
        ];
        direction = { x: 1, y: 0 };
        nextDirection = { x: 1, y: 0 };
        score = 0;
        gameOver = false;
        placeFood();
        updateScore();
      }

      function moveSnake() {
        // Create new head
        const head = {
          x: snake[0].x + direction.x,
          y: snake[0].y + direction.y,
        };

        // Wrap around edges
        if (head.x < 0) head.x = Math.floor(canvasWidth / gridSize) - 1;
        if (head.x >= canvasWidth / gridSize) head.x = 0;
        if (head.y < 0) head.y = Math.floor(canvasHeight / gridSize) - 1;
        if (head.y >= canvasHeight / gridSize) head.y = 0;

        // Add new head to beginning of snake
        snake.unshift(head);

        // Remove tail unless food was eaten
        if (head.x !== food.x || head.y !== food.y) {
          snake.pop();
        } else {
          placeFood();
          score += 10;
          // Increase speed slightly with each food
          if (frameRate < 20) {
            frameRate += 0.5;
            p.frameRate(frameRate);
          }
        }
      }

      function checkCollision() {
        // Check if snake collides with itself
        const head = snake[0];
        for (let i = 1; i < snake.length; i++) {
          if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver = true;
            return;
          }
        }
      }

      function checkFood() {
        const head = snake[0];
        if (head.x === food.x && head.y === food.y) {
          placeFood();
          score += 10;
        }
      }

      function placeFood() {
        // Find a position for food that's not occupied by the snake
        let validPosition = false;
        while (!validPosition) {
          food = {
            x: Math.floor(p.random(canvasWidth / gridSize)),
            y: Math.floor(p.random(canvasHeight / gridSize)),
          };

          validPosition = true;
          // Check if food is on snake
          for (const segment of snake) {
            if (segment.x === food.x && segment.y === food.y) {
              validPosition = false;
              break;
            }
          }
        }
      }

      function drawSnake() {
        p.noStroke();

        // Draw snake body
        for (let i = 1; i < snake.length; i++) {
          p.fill(0, 255, 0); // Green body
          p.rect(
            snake[i].x * gridSize,
            snake[i].y * gridSize,
            gridSize - 2,
            gridSize - 2,
            4
          );
        }

        // Draw snake head
        p.fill(0, 200, 0); // Darker green head
        p.rect(
          snake[0].x * gridSize,
          snake[0].y * gridSize,
          gridSize - 2,
          gridSize - 2,
          6
        );
      }

      function drawFood() {
        p.fill(255, 0, 0); // Red food
        p.ellipse(
          food.x * gridSize + gridSize / 2,
          food.y * gridSize + gridSize / 2,
          gridSize * 0.8,
          gridSize * 0.8
        );
      }

      function drawGrid() {
        p.stroke(30);
        p.strokeWeight(0.5);

        // Draw vertical lines
        for (let x = 0; x <= canvasWidth; x += gridSize) {
          p.line(x, 0, x, canvasHeight);
        }

        // Draw horizontal lines
        for (let y = 0; y <= canvasHeight; y += gridSize) {
          p.line(0, y, canvasWidth, y);
        }
      }

      function updateScore() {
        const scoreElement = document.getElementById("snake-game-score");
        if (scoreElement) {
          scoreElement.textContent = `Score: ${score}`;
        }
      }
    };

    // Create new p5 instance
    this.p5Instance = new p5(sketch);
  }

  // Matrix rain effect
  startMatrixEffect(outputElement) {
    // Stop any existing matrix effect
    this.stopMatrixEffect();

    // Create canvas for matrix effect
    const matrixContainer = document.createElement("div");
    matrixContainer.className = "matrix-container";
    matrixContainer.id = "matrix-container";

    const canvas = document.createElement("canvas");
    canvas.id = "matrix-canvas";
    matrixContainer.appendChild(canvas);

    const instructions = document.createElement("div");
    instructions.className = "matrix-instructions";
    instructions.textContent = "Type 'stop-matrix' to exit";
    matrixContainer.appendChild(instructions);

    outputElement.appendChild(matrixContainer);

    // Set up canvas
    const ctx = canvas.getContext("2d");
    canvas.width = matrixContainer.offsetWidth;
    canvas.height = 300;

    // Matrix characters
    const characters =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%\"'#&_(),.;:?!\\|{}<>[]^~";
    const columns = Math.floor(canvas.width / 20);
    const drops = [];

    // Initialize drops
    for (let i = 0; i < columns; i++) {
      drops[i] = Math.floor(Math.random() * -20);
    }

    // Matrix green color in current theme
    const getMatrixColor = () => {
      const themeColors = {
        default: "#00ff00",
        dracula: "#50fa7b",
        solarized: "#859900",
        nord: "#a3be8c",
      };
      return themeColors[this.currentTheme] || "#00ff00";
    };

    // Draw matrix effect
    const drawMatrix = () => {
      // Semi-transparent black to create fade effect
      ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = getMatrixColor();
      ctx.font = "15px monospace";

      for (let i = 0; i < drops.length; i++) {
        // Random character
        const char = characters[Math.floor(Math.random() * characters.length)];

        // Draw character
        ctx.fillText(char, i * 20, drops[i] * 20);

        // Move drop down
        if (drops[i] * 20 > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }

        drops[i]++;
      }
    };

    // Start animation
    this.matrixInterval = setInterval(drawMatrix, 50);
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }

  stopMatrixEffect() {
    if (this.matrixInterval) {
      clearInterval(this.matrixInterval);
      this.matrixInterval = null;
    }

    const matrixContainer = document.getElementById("matrix-container");
    if (matrixContainer) {
      matrixContainer.remove();
    }
  }

  // Weather command — uses wttr.in (free, no API key required)
  async showWeather(location, outputElement) {
    if (!location) {
      this.printToOutput(
        outputElement,
        "Please specify a location. Usage: weather [city name]\nExample: weather tunis",
        "error"
      );
      return;
    }

    this.printToOutput(
      outputElement,
      `Fetching weather for ${location}...`,
      "info"
    );

    try {
      // wttr.in — free weather API, no key needed
      const url = `https://wttr.in/${encodeURIComponent(location)}?format=j1`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} — city not found or service unavailable.`);
      }

      const data = await response.json();
      const current = data.current_condition[0];
      const area = data.nearest_area[0];
      const cityName = area.areaName[0].value;
      const country = area.country[0].value;

      const tempC = parseInt(current.temp_C);
      const feelsLike = parseInt(current.FeelsLikeC);
      const humidity = current.humidity;
      const windKmph = current.windspeedKmph;
      const desc = current.weatherDesc[0].value;
      const visibility = current.visibility;

      // Pick an emoji for the condition
      const descLower = desc.toLowerCase();
      let icon = "🌤️";
      if (descLower.includes("sunny") || descLower.includes("clear")) icon = "☀️";
      else if (descLower.includes("cloud")) icon = "☁️";
      else if (descLower.includes("rain") || descLower.includes("drizzle")) icon = "🌧️";
      else if (descLower.includes("storm") || descLower.includes("thunder")) icon = "⛈️";
      else if (descLower.includes("snow")) icon = "❄️";
      else if (descLower.includes("fog") || descLower.includes("mist")) icon = "🌫️";
      else if (descLower.includes("wind")) icon = "💨";
      else if (descLower.includes("overcast")) icon = "🌥️";

      const weatherHTML = `<div class="weather-container">
        <div class="weather-header">
          <span style="color: #ffff00; font-weight: bold;">${icon} Weather for ${cityName}, ${country}</span>
        </div>
        <div class="weather-body">
          <div class="weather-main">
            <span style="font-size: 2rem; color: #ffffff;">${tempC}°C</span>
            <span style="color: #cccccc;"> ${desc}</span>
          </div>
          <div class="weather-details">
            <div><span style="color: #87cefa;">Feels like:</span> ${feelsLike}°C</div>
            <div><span style="color: #87cefa;">Humidity:</span> ${humidity}%</div>
            <div><span style="color: #87cefa;">Wind:</span> ${windKmph} km/h</div>
            <div><span style="color: #87cefa;">Visibility:</span> ${visibility} km</div>
          </div>
        </div>
      </div>`;

      this.printToOutput(outputElement, weatherHTML, "");
    } catch (error) {
      this.printToOutput(
        outputElement,
        `Failed to fetch weather data: ${error.message}`,
        "error"
      );
    }
  }

  // Calculator command
  calculate(expression, outputElement) {
    if (!expression) {
      this.printToOutput(
        outputElement,
        "Please enter a mathematical expression. Usage: calc [expression]",
        "error"
      );
      return;
    }

    try {
      // Sanitize the expression to prevent code injection
      // Only allow numbers, basic operators, parentheses, and some math functions
      const sanitizedExpression = expression.replace(/[^0-9+\-*/().%\s]/g, "");

      // Evaluate the expression
      const result = eval(sanitizedExpression);

      if (isNaN(result) || !isFinite(result)) {
        throw new Error("Invalid result");
      }

      // Format the result
      const formattedResult =
        typeof result === "number" && !Number.isInteger(result)
          ? result.toFixed(4).replace(/\.?0+$/, "")
          : result.toString();

      const calculationHTML = `<div class="calculation">
        <div class="calculation-expression">${this.wrapWithColor(
          expression,
          "#87cefa"
        )}</div>
        <div class="calculation-result">${this.wrapWithColor(
          "= " + formattedResult,
          "#98fb98"
        )}</div>
      </div>`;

      this.printToOutput(outputElement, calculationHTML, "");
    } catch (error) {
      this.printToOutput(
        outputElement,
        `Error: Could not evaluate the expression. Make sure it's a valid mathematical expression.`,
        "error"
      );
    }
  }

  // LinkedIn Cover Generator
  generateLinkedInCover(outputElement) {
    // Create container for the LinkedIn cover
    const coverContainer = document.createElement("div");
    coverContainer.className = "linkedin-cover-container";
    coverContainer.style.width = "100%";
    coverContainer.style.height = "300px";
    coverContainer.style.position = "relative";
    coverContainer.style.overflow = "hidden";
    coverContainer.style.borderRadius = "8px";
    coverContainer.style.marginTop = "10px";
    coverContainer.style.marginBottom = "20px";
    coverContainer.style.boxShadow = "0 10px 30px rgba(0,0,0,0.4)";
    coverContainer.style.border = "1px solid rgba(255,255,255,0.1)";

    // Create terminal-like background
    const background = document.createElement("div");
    background.style.position = "absolute";
    background.style.top = "0";
    background.style.left = "0";
    background.style.width = "100%";
    background.style.height = "100%";
    background.style.backgroundColor = "#1e1e2e";
    background.style.zIndex = "1";
    coverContainer.appendChild(background);

    // Add terminal header
    const terminalHeader = document.createElement("div");
    terminalHeader.style.position = "absolute";
    terminalHeader.style.top = "0";
    terminalHeader.style.left = "0";
    terminalHeader.style.width = "100%";
    terminalHeader.style.height = "30px";
    terminalHeader.style.backgroundColor = "#282a36";
    terminalHeader.style.borderBottom = "1px solid rgba(255,255,255,0.1)";
    terminalHeader.style.display = "flex";
    terminalHeader.style.alignItems = "center";
    terminalHeader.style.padding = "0 10px";
    terminalHeader.style.zIndex = "2";

    // Add terminal buttons
    const buttonsContainer = document.createElement("div");
    buttonsContainer.style.display = "flex";
    buttonsContainer.style.gap = "6px";

    const colors = ["#ff5f56", "#ffbd2e", "#27c93f"];
    colors.forEach((color) => {
      const button = document.createElement("div");
      button.style.width = "12px";
      button.style.height = "12px";
      button.style.borderRadius = "50%";
      button.style.backgroundColor = color;
      buttonsContainer.appendChild(button);
    });

    terminalHeader.appendChild(buttonsContainer);

    // Add terminal title
    const terminalTitle = document.createElement("div");
    terminalTitle.textContent = "nourchene@portfolio: ~/interactive-resume";
    terminalTitle.style.color = "#f8f8f2";
    terminalTitle.style.fontSize = "12px";
    terminalTitle.style.fontFamily = "'Fira Code', monospace";
    terminalTitle.style.margin = "0 auto";
    terminalHeader.appendChild(terminalTitle);

    coverContainer.appendChild(terminalHeader);

    // Add terminal content
    const terminalContent = document.createElement("div");
    terminalContent.style.position = "absolute";
    terminalContent.style.top = "30px";
    terminalContent.style.left = "0";
    terminalContent.style.width = "100%";
    terminalContent.style.height = "calc(100% - 30px)";
    terminalContent.style.padding = "15px";
    terminalContent.style.boxSizing = "border-box";
    terminalContent.style.zIndex = "2";
    terminalContent.style.overflow = "hidden";
    coverContainer.appendChild(terminalContent);

    // Add ASCII art
    const asciiArt = document.createElement("pre");
    asciiArt.style.color = "#d4843e";
    asciiArt.style.margin = "0";
    asciiArt.style.fontSize = "10px";
    asciiArt.style.fontFamily = "'Fira Code', monospace";
    asciiArt.style.lineHeight = "1";
    asciiArt.innerHTML = `███╗   ██╗ ██████╗ ██╗   ██╗██████╗  ██████╗██╗  ██╗███████╗███╗   ██╗███████╗
████╗  ██║██╔═══██╗██║   ██║██╔══██╗██╔════╝██║  ██║██╔════╝████╗  ██║██╔════╝
██╔██╗ ██║██║   ██║██║   ██║██████╔╝██║     ███████║█████╗  ██╔██╗ ██║█████╗  
██║╚██╗██║██║   ██║██║   ██║██╔══██╗██║     ██╔══██║██╔══╝  ██║╚██╗██║██╔══╝  
██║ ╚████║╚██████╔╝╚██████╔╝██║  ██║╚██████╗██║  ██║███████╗██║ ╚████║███████╗
╚═╝  ╚═══╝ ╚═════╝  ╚═════╝ ╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═══╝╚══════╝`;
    terminalContent.appendChild(asciiArt);

    // Add divider
    const divider = document.createElement("div");
    divider.style.width = "100%";
    divider.style.height = "1px";
    divider.style.backgroundColor = "#555555";
    divider.style.margin = "8px 0";
    terminalContent.appendChild(divider);

    // Add subtitle
    const subtitle = document.createElement("div");
    subtitle.textContent = "Interactive Terminal Resume";
    subtitle.style.color = "#888888";
    subtitle.style.fontSize = "12px";
    subtitle.style.fontFamily = "'Fira Code', monospace";
    subtitle.style.textAlign = "center";
    subtitle.style.marginBottom = "5px";
    terminalContent.appendChild(subtitle);

    // Add role
    const role = document.createElement("div");
    role.textContent = "Full-Stack Developer · TEK-UP University (ING-3) · Tunisia";
    role.style.color = "#666666";
    role.style.fontSize = "10px";
    role.style.fontFamily = "'Fira Code', monospace";
    role.style.textAlign = "center";
    role.style.marginBottom = "10px";
    terminalContent.appendChild(role);

    // Add another divider
    const divider2 = document.createElement("div");
    divider2.style.width = "100%";
    divider2.style.height = "1px";
    divider2.style.backgroundColor = "#555555";
    divider2.style.margin = "8px 0";
    terminalContent.appendChild(divider2);

    // Add command prompt
    const promptContainer = document.createElement("div");
    promptContainer.style.display = "flex";
    promptContainer.style.alignItems = "center";
    promptContainer.style.marginTop = "10px";

    const prompt = document.createElement("span");
    prompt.textContent = "➜";
    prompt.style.color = "#87af87";
    prompt.style.marginRight = "8px";
    prompt.style.fontSize = "14px";
    promptContainer.appendChild(prompt);

    const command = document.createElement("span");
    command.textContent = "help";
    command.style.color = "#f8f8f2";
    command.style.fontFamily = "'Fira Code', monospace";
    command.style.fontSize = "14px";
    promptContainer.appendChild(command);

    terminalContent.appendChild(promptContainer);

    // Add command output preview
    const commandOutput = document.createElement("div");
    commandOutput.style.marginTop = "10px";

    // Create a mini help menu
    const helpTitle = document.createElement("div");
    helpTitle.textContent = "🚀 Available Commands";
    helpTitle.style.color = "#ffff00";
    helpTitle.style.fontSize = "12px";
    helpTitle.style.fontWeight = "bold";
    helpTitle.style.marginBottom = "8px";
    commandOutput.appendChild(helpTitle);

    // Add main commands category
    const mainCmdTitle = document.createElement("div");
    mainCmdTitle.textContent = "Main Commands:";
    mainCmdTitle.style.color = "#00ffff";
    mainCmdTitle.style.fontSize = "10px";
    mainCmdTitle.style.marginBottom = "4px";
    commandOutput.appendChild(mainCmdTitle);

    // Add some sample main commands
    const mainCommands = [
      { cmd: "about", desc: "Display professional summary" },
      { cmd: "skills", desc: "View technical expertise" },
      { cmd: "experience", desc: "Show work history" },
    ];

    mainCommands.forEach((item) => {
      const cmdLine = document.createElement("div");
      cmdLine.style.display = "flex";
      cmdLine.style.fontSize = "10px";
      cmdLine.style.marginBottom = "4px";

      const cmdName = document.createElement("span");
      cmdName.textContent = "• " + item.cmd;
      cmdName.style.color = "#98fb98";
      cmdName.style.width = "80px";
      cmdLine.appendChild(cmdName);

      const cmdDesc = document.createElement("span");
      cmdDesc.textContent = item.desc;
      cmdDesc.style.color = "#ffffff";
      cmdLine.appendChild(cmdDesc);

      commandOutput.appendChild(cmdLine);
    });

    // Add utility commands category
    const utilityCmdTitle = document.createElement("div");
    utilityCmdTitle.textContent = "Utility Commands:";
    utilityCmdTitle.style.color = "#00ffff";
    utilityCmdTitle.style.fontSize = "10px";
    utilityCmdTitle.style.marginTop = "8px";
    utilityCmdTitle.style.marginBottom = "4px";
    commandOutput.appendChild(utilityCmdTitle);

    // Add some sample utility commands
    const utilityCommands = [
      { cmd: "game", desc: "Play a mini-game" },
      { cmd: "matrix", desc: "Start Matrix effect" },
    ];

    utilityCommands.forEach((item) => {
      const cmdLine = document.createElement("div");
      cmdLine.style.display = "flex";
      cmdLine.style.fontSize = "10px";
      cmdLine.style.marginBottom = "4px";

      const cmdName = document.createElement("span");
      cmdName.textContent = "• " + item.cmd;
      cmdName.style.color = "#98fb98";
      cmdName.style.width = "80px";
      cmdLine.appendChild(cmdName);

      const cmdDesc = document.createElement("span");
      cmdDesc.textContent = item.desc;
      cmdDesc.style.color = "#ffffff";
      cmdLine.appendChild(cmdDesc);

      commandOutput.appendChild(cmdLine);
    });

    terminalContent.appendChild(commandOutput);

    // Add URL at the bottom
    const urlContainer = document.createElement("div");
    urlContainer.style.position = "absolute";
    urlContainer.style.bottom = "10px";
    urlContainer.style.left = "0";
    urlContainer.style.width = "100%";
    urlContainer.style.textAlign = "center";

    const url = document.createElement("div");
    url.textContent = "nourchenehamouda.portfolio";
    url.style.color = "#87cefa";
    url.style.fontSize = "12px";
    url.style.fontFamily = "'Fira Code', monospace";
    urlContainer.appendChild(url);

    terminalContent.appendChild(urlContainer);

    // Add screenshot instructions
    const instructions = document.createElement("div");
    instructions.innerHTML = "";
    instructions.style.position = "absolute";
    instructions.style.bottom = "10px";
    instructions.style.right = "10px";
    instructions.style.color = "#ffffff";
    instructions.style.opacity = "0.7";
    instructions.style.fontSize = "10px";
    instructions.style.zIndex = "3";
    coverContainer.appendChild(instructions);

    // Append the cover to the output
    outputElement.appendChild(coverContainer);

    // Scroll to make sure the cover is visible
    this.scrollToBottom(outputElement.closest(".terminal-content"));
  }
}

// Initialize the terminal
new TerminalResume();
