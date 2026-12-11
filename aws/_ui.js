  <script>
    const ROSTER = JSON.parse(document.getElementById("roster").textContent);

    const COPY = {
      en: {
        title: "AWS students",
        langLabel: "Language",
        who: "Students",
        whoAll: "All students",
        whoOnline: "Online",
        whoHint: "Online is the current online cohort.",
        course: "Course",
        courseAll: "All courses",
        foundation: "Foundation",
        architecture: "Architecture",
        courseHint: "Choosing a course shows only that course.",
        progress: "Progress",
        progressAll: "All",
        finished: "Finished",
        unfinished: "Unfinished",
        progressHint: "Finished means a final score of 80% or higher.",
        search: "Search",
        searchPlaceholder: "Name or email",
        sort: "Sort",
        sortName: "Name",
        sortScore: "Score",
        chartTitle: "Progress by course",
        caption: "These bars count the students in the list.",
        both: "A person in both courses is counted once in each course.",
        noStudentsCourse: "No students in this view",
        none: "Not started",
        early: "Early",
        mid: "Midway",
        done: "Finished",
        rangeNone: "0%",
        rangeEarly: "1–39%",
        rangeMid: "40–79%",
        rangeDone: "80–100%",
        noEmail: "No email on file",
        noGrade: "No grade yet",
        onlineTag: "Online",
        finishedTag: "Finished",
        unfinishedTag: "Unfinished",
        empty: "No students match. Choose All students to see everyone.",
        footer: "Grades exported 10 Dec 2026. A course counts as finished at a final score of 80% or higher.",
        noscript: "This page needs JavaScript to filter the roster.",
        showing: "Showing",
        inCourse: "in",
        whoFinished: "who finished",
        whoUnfinished: "who have not finished",
        finishedOf: "finished",
        unfinishedOf: "unfinished",
        tableCaption: "Student counts by course and progress",
        colCourse: "Course",
        colNone: "Not started",
        colEarly: "Early, 1 to 39 percent",
        colMid: "Midway, 40 to 79 percent",
        colDone: "Finished, 80 to 100 percent"
      },
      ru: {
        title: "Студенты AWS",
        langLabel: "Язык",
        who: "Студенты",
        whoAll: "Все студенты",
        whoOnline: "Онлайн",
        whoHint: "Онлайн — это текущая онлайн-группа.",
        course: "Курс",
        courseAll: "Все курсы",
        foundation: "Foundation",
        architecture: "Architecture",
        courseHint: "Выбранный курс оставляет на экране только его.",
        progress: "Прогресс",
        progressAll: "Все",
        finished: "Завершили",
        unfinished: "Не завершили",
        progressHint: "Завершили — это итоговый балл от 80%.",
        search: "Поиск",
        searchPlaceholder: "Имя или почта",
        sort: "Сортировка",
        sortName: "По имени",
        sortScore: "По баллу",
        chartTitle: "Прогресс по курсам",
        caption: "Полосы считают студентов из списка выше.",
        both: "Студент на обоих курсах считается один раз в каждом.",
        noStudentsCourse: "В этом виде нет студентов",
        none: "Не начинали",
        early: "Начало",
        mid: "Середина",
        done: "Завершили",
        rangeNone: "0%",
        rangeEarly: "1–39%",
        rangeMid: "40–79%",
        rangeDone: "80–100%",
        noEmail: "Почты нет",
        noGrade: "Оценки ещё нет",
        onlineTag: "Онлайн",
        finishedTag: "Завершил",
        unfinishedTag: "Не завершил",
        empty: "Никто не подошёл. Нажмите «Все студенты», чтобы увидеть всех.",
        footer: "Оценки выгружены 10 дек. 2026. Курс считается завершённым при итоговом балле от 80%.",
        noscript: "Чтобы фильтровать список, нужен JavaScript.",
        showing: "Показано",
        inCourse: "курса",
        whoFinished: "которые завершили",
        whoUnfinished: "которые не завершили",
        finishedOf: "завершён",
        unfinishedOf: "не завершён",
        tableCaption: "Число студентов по курсу и прогрессу",
        colCourse: "Курс",
        colNone: "Не начинали",
        colEarly: "Начало, от 1 до 39 процентов",
        colMid: "Середина, от 40 до 79 процентов",
        colDone: "Завершили, от 80 до 100 процентов"
      }
    };

    const BANDS = [
      { id: "none", key: "none", range: "rangeNone", color: { foundation: "#c5d0dc", architecture: "#ead8cc" } },
      { id: "early", key: "early", range: "rangeEarly", color: { foundation: "#7fa0c0", architecture: "#e0a888" } },
      { id: "mid", key: "mid", range: "rangeMid", color: { foundation: "#3e6f99", architecture: "#d4845a" } },
      { id: "done", key: "done", range: "rangeDone", color: { foundation: "#1f4e79", architecture: "#c4622d" } }
    ];

    const state = {
      who: "all",
      course: "all",
      progress: "all",
      sort: "name",
      query: ""
    };

    let lang = "en";
    const summaryEl = document.getElementById("summary");
    const chartEl = document.getElementById("chart");
    const tableBody = document.querySelector("#chart-table tbody");
    const listEl = document.getElementById("list");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function t(key) {
      return COPY[lang][key];
    }

    function ruPlural(count, forms) {
      const n10 = count % 10;
      const n100 = count % 100;
      if (n10 === 1 && n100 !== 11) return forms[0];
      if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
      return forms[2];
    }

    function studentPhrase(count, online) {
      if (lang === "ru") {
        const word = online
          ? ruPlural(count, ["онлайн-студент", "онлайн-студента", "онлайн-студентов"])
          : ruPlural(count, ["студент", "студента", "студентов"]);
        return count + " " + word;
      }
      const noun = count === 1 ? "student" : "students";
      return online ? count + " online " + noun : count + " " + noun;
    }

    function initialLang() {
      try {
        const saved = localStorage.getItem("aws-stats-lang");
        if (saved === "en" || saved === "ru") return saved;
      } catch (error) {
        /* private mode */
      }
      return (navigator.language || "").toLowerCase().startsWith("ru") ? "ru" : "en";
    }

    function applyChrome() {
      document.documentElement.lang = lang;
      document.title = t("title");
      document.getElementById("title").textContent = t("title");
      document.getElementById("lang-label").textContent = t("langLabel");
      document.querySelector("[data-lang='en']").setAttribute("aria-pressed", lang === "en" ? "true" : "false");
      document.querySelector("[data-lang='ru']").setAttribute("aria-pressed", lang === "ru" ? "true" : "false");
      document.getElementById("legend-who").textContent = t("who");
      document.getElementById("hint-who").textContent = t("whoHint");
      document.getElementById("legend-course").textContent = t("course");
      document.getElementById("hint-course").textContent = t("courseHint");
      document.getElementById("legend-progress").textContent = t("progress");
      document.getElementById("hint-progress").textContent = t("progressHint");
      document.getElementById("search-label").textContent = t("search");
      document.getElementById("search").placeholder = t("searchPlaceholder");
      document.getElementById("legend-sort").textContent = t("sort");
      document.getElementById("chart-title").textContent = t("chartTitle");
      document.getElementById("footer").textContent = t("footer");
      document.getElementById("table-caption").textContent = t("tableCaption");
      document.getElementById("col-course").textContent = t("colCourse");
      document.getElementById("col-none").textContent = t("colNone");
      document.getElementById("col-early").textContent = t("colEarly");
      document.getElementById("col-mid").textContent = t("colMid");
      document.getElementById("col-done").textContent = t("colDone");
      const noscript = document.querySelector(".noscript p");
      if (noscript) noscript.textContent = t("noscript");
      const labels = {
        "who:all": "whoAll",
        "who:online": "whoOnline",
        "course:all": "courseAll",
        "course:foundation": "foundation",
        "course:architecture": "architecture",
        "progress:all": "progressAll",
        "progress:finished": "finished",
        "progress:unfinished": "unfinished",
        "sort:name": "sortName",
        "sort:score": "sortScore"
      };
      document.querySelectorAll(".controls button[data-group]").forEach(button => {
        const key = labels[button.dataset.group + ":" + button.dataset.value];
        if (key) button.textContent = t(key);
      });
    }

    function enrolled(person, course) {
      if (course === "architecture") return person.architecture !== null;
      if (person.foundation !== null) return true;
      return person.online === true && person.architecture === null;
    }

    function scoreOf(person, course) {
      if (!enrolled(person, course)) return null;
      const value = person[course];
      return value === null ? 0 : value;
    }

    function pending(person, course) {
      return course === "foundation" && person.foundation === null && enrolled(person, course);
    }

    function bandId(score) {
      if (score <= 0) return "none";
      if (score < 40) return "early";
      if (score < 80) return "mid";
      return "done";
    }

    function passesWho(person) {
      return state.who === "all" || person.online === true;
    }

    function passesCourse(person) {
      return state.course === "all" || enrolled(person, state.course);
    }

    function passesProgress(person) {
      if (state.progress === "all") return true;
      const courses = (state.course === "all" ? ["foundation", "architecture"] : [state.course])
        .filter(course => enrolled(person, course));
      if (courses.length === 0) return false;
      const finished = courses.map(course => scoreOf(person, course) >= 80);
      if (state.progress === "finished") return finished.some(Boolean);
      return finished.every(flag => !flag);
    }

    function passesSearch(person) {
      const query = state.query.trim().toLowerCase();
      if (!query) return true;
      const email = (person.email || "").toLowerCase();
      return person.name.toLowerCase().includes(query) || email.includes(query);
    }

    function population() {
      return ROSTER.filter(person => passesWho(person) && passesCourse(person) && passesProgress(person) && passesSearch(person));
    }

    function formatScore(value) {
      const rounded = Math.round(value * 100) / 100;
      return String(rounded) + "%";
    }

    function resultText(people) {
      if (people.length === 0) return t("empty");
      let text = t("showing") + " " + studentPhrase(people.length, state.who === "online");
      if (state.course === "foundation" || state.course === "architecture") {
        text += " " + t("inCourse") + " " + t(state.course);
      }
      if (state.progress === "finished") text += ", " + t("whoFinished");
      if (state.progress === "unfinished") text += ", " + t("whoUnfinished");
      return text + ".";
    }

    function courseCounts(people, course) {
      const enrolledPeople = people.filter(person => enrolled(person, course));
      const counts = { none: 0, early: 0, mid: 0, done: 0 };
      enrolledPeople.forEach(person => {
        counts[bandId(scoreOf(person, course))] += 1;
      });
      return { total: enrolledPeople.length, counts };
    }

    function esc(value) {
      return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
      })[character]);
    }

    function renderChart(people) {
      const courses = state.course === "all" ? ["foundation", "architecture"] : [state.course];
      chartEl.classList.toggle("one", courses.length === 1);
      const columns = courses.map(course => {
        const title = t(course);
        const stats = courseCounts(people, course);
        const rows = BANDS.map(band => {
          const count = stats.counts[band.id];
          const percent = stats.total === 0 ? 0 : Math.round((count / stats.total) * 100);
          return { band, count, percent };
        });
        return { course, title, stats, rows };
      });

      chartEl.innerHTML = columns.map(column => `
        <section class="course" style="--course:${column.course === "foundation" ? "#1f4e79" : "#c4622d"}">
          <h2>${esc(column.title)}</h2>
          <p class="course-count">${column.stats.total === 0 ? esc(t("noStudentsCourse")) : esc(studentPhrase(column.stats.total, false))}</p>
          <div class="bands">
            ${column.rows.map(row => `
              <div class="band">
                <span class="band-name">${esc(t(row.band.key))}<small>${esc(t(row.band.range))}</small></span>
                <span class="track">
                  <svg class="bar" viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true">
                    <rect data-ratio="${column.stats.total === 0 ? 0 : row.count / column.stats.total}" x="0" y="0" width="100" height="36" fill="${row.band.color[column.course]}"></rect>
                  </svg>
                </span>
                <span class="band-stat"><b>${row.count}</b><small>${row.percent}%</small></span>
              </div>
            `).join("")}
          </div>
        </section>
      `).join("");

      const rects = chartEl.querySelectorAll("rect");
      const apply = () => {
        rects.forEach(rect => {
          rect.style.transform = "scaleX(" + rect.dataset.ratio + ")";
        });
      };
      if (reduceMotion) apply();
      else requestAnimationFrame(apply);

      tableBody.innerHTML = columns.map(column => `
        <tr>
          <th scope="row">${esc(column.title)}</th>
          ${BANDS.map(band => `<td>${column.stats.counts[band.id]}</td>`).join("")}
        </tr>
      `).join("");

      const caption = document.getElementById("caption");
      caption.textContent = state.course === "all" ? t("caption") + " " + t("both") : t("caption");
    }

    function sortPeople(people) {
      const copy = people.slice();
      const byName = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
      if (state.sort === "name") {
        copy.sort(byName);
        return copy;
      }
      const rank = person => {
        if (state.course === "foundation" || state.course === "architecture") {
          return enrolled(person, state.course) ? scoreOf(person, state.course) : -1;
        }
        const scores = ["foundation", "architecture"]
          .filter(course => enrolled(person, course))
          .map(course => scoreOf(person, course));
        return scores.length ? Math.max.apply(null, scores) : -1;
      };
      copy.sort((a, b) => rank(b) - rank(a) || byName(a, b));
      return copy;
    }

    function scoreLine(person, course) {
      if (!enrolled(person, course)) return "";
      const title = t(course);
      if (pending(person, course)) {
        return `<p><span class="word">${esc(title)}</span> <strong class="open ${course}">${esc(t("noGrade"))}</strong></p>`;
      }
      const score = person[course];
      const klass = score >= 80 ? "done" : "open";
      return `<p><span class="word">${esc(title)}</span> <strong class="${klass} ${course}">${formatScore(score)}</strong></p>`;
    }

    function tagsFor(person) {
      const tags = [];
      if (person.online) tags.push(["online", t("onlineTag")]);
      const courses = ["foundation", "architecture"].filter(course => enrolled(person, course));
      courses.forEach(course => tags.push([course, t(course)]));
      const finished = courses.filter(course => scoreOf(person, course) >= 80);
      if (courses.length <= 1 || finished.length === 0 || finished.length === courses.length) {
        tags.push([finished.length ? "finished" : "unfinished", finished.length ? t("finishedTag") : t("unfinishedTag")]);
      } else {
        courses.forEach(course => {
          const did = scoreOf(person, course) >= 80;
          tags.push([did ? "finished" : "unfinished", t(course) + " " + t(did ? "finishedOf" : "unfinishedOf")]);
        });
      }
      return tags;
    }

    function renderList(people) {
      const shown = sortPeople(people);
      summaryEl.textContent = resultText(shown);
      if (shown.length === 0) {
        listEl.innerHTML = `<li class="empty">${esc(t("empty"))}</li>`;
        return;
      }
      listEl.innerHTML = shown.map(person => {
        const email = person.email
          ? `<a class="email" href="mailto:${esc(person.email)}">${esc(person.email)}</a>`
          : `<p class="email">${esc(t("noEmail"))}</p>`;
        const tags = tagsFor(person).map(([kind, label]) => `<span class="tag ${kind}">${esc(label)}</span>`).join("");
        return `<li class="student">
          <div><p class="name">${esc(person.name)}</p>${email}</div>
          <div class="scores">${scoreLine(person, "foundation")}${scoreLine(person, "architecture")}</div>
          <div class="tags">${tags}</div>
        </li>`;
      }).join("");
    }

    function render() {
      applyChrome();
      const people = population();
      renderList(people);
      renderChart(people);
    }

    document.querySelector(".controls").addEventListener("click", event => {
      const button = event.target.closest("button[data-group]");
      if (!button) return;
      state[button.dataset.group] = button.dataset.value;
      button.parentElement.querySelectorAll("button").forEach(item => {
        item.setAttribute("aria-pressed", item === button ? "true" : "false");
      });
      render();
    });

    document.querySelector(".lang").addEventListener("click", event => {
      const button = event.target.closest("button[data-lang]");
      if (!button || button.dataset.lang === lang) return;
      lang = button.dataset.lang;
      try {
        localStorage.setItem("aws-stats-lang", lang);
      } catch (error) {
        /* private mode */
      }
      render();
    });

    document.getElementById("search").addEventListener("input", event => {
      state.query = event.target.value;
      render();
    });

    lang = initialLang();
    render();
  </script>
</body>

</html>
