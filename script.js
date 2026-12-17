const DEFAULT_PARTS = {
  main: [
    "ブレイブ", "アーク", "ダーク", "リーパー", "ブラッシュ",
    "ボルト", "ブラスト", "フレイム", "エクリプス", "ハント",
    "マイト", "ファング", "フレア", "フォート", "リグル", "アントラーズ"
  ],
  assist: [
    "S（スラッシュ）", "R（ラウンド）", "B（バンパー）", "T（ターン）",
    "C（チャージ）", "J（ジャギー）", "A（アサルト）", "W（ウィール）",
    "M（マッシブ）", "D（デュアル）", "F（フリー）", "H（ヘビー）",
    "Z（ジリオン）", "K（ナックル）", "V（ヴァーチカル）", "E（イレイズ）",
    "O（オッド）", "G（グラビティ）", "Q（クエル）"
  ],
  over: [
    "B（ブレイク）", "G（ガード）", "F（フロー）", "P（ピーク）",
    "O（アウター）", "T（タフ）", "W（ウエイト）"
  ],
  metal: [
    "ブリッツ", "フォートレス", "レイジ", "デルタ",
    "ウィップ", "トレッド", "フォース"
  ]
};

const STORAGE_KEY = "beyblade_x_cx_parts_v1";

function loadParts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.main && parsed.assist && parsed.over && parsed.metal) {
        return parsed;
      }
    }
  } catch (e) {
    console.error("データの読み込みに失敗しました:", e);
  }
  return structuredClone(DEFAULT_PARTS);
}

function saveParts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(partsData));
}

let partsData = loadParts();
let hasGenerated = false;

const expandToggle = document.getElementById("expandToggle");
const generateBtn = document.getElementById("generateBtn");
const resetDefaultBtn = document.getElementById("resetDefaultBtn");

const rowMain = document.getElementById("row-main");
const rowOver = document.getElementById("row-over");
const rowMetal = document.getElementById("row-metal");

const resultMain = document.getElementById("result-main");
const resultOver = document.getElementById("result-over");
const resultMetal = document.getElementById("result-metal");
const resultAssist = document.getElementById("result-assist");

function getRandomItem(list) {
  if (!list || list.length === 0) {
    return "（パーツ未登録）";
  }
  const index = Math.floor(Math.random() * list.length);
  return list[index];
}

function setResultBox(element, text) {
  element.textContent = text;
  element.classList.remove("pop");
  void element.offsetWidth;
  element.classList.add("pop");
}

function generateCombination() {
  hasGenerated = true;
  const isExpand = expandToggle.checked;

  if (isExpand) {
    setResultBox(resultOver, getRandomItem(partsData.over));
    setResultBox(resultMetal, getRandomItem(partsData.metal));
    setResultBox(resultAssist, getRandomItem(partsData.assist));
  } else {
    setResultBox(resultMain, getRandomItem(partsData.main));
    setResultBox(resultAssist, getRandomItem(partsData.assist));
  }
}

function updateModeDisplay() {
  const isExpand = expandToggle.checked;

  if (isExpand) {
    rowMain.classList.add("hidden");
    rowOver.classList.remove("hidden");
    rowMetal.classList.remove("hidden");
  } else {
    rowMain.classList.remove("hidden");
    rowOver.classList.add("hidden");
    rowMetal.classList.add("hidden");
  }

  if (hasGenerated) {
    generateCombination();
  }
}

function renderPartList(category) {
  const listEl = document.getElementById(`list-${category}`);
  const countEl = document.getElementById(`count-${category}`);
  const items = partsData[category];

  countEl.textContent = items.length;
  listEl.innerHTML = "";

  if (items.length === 0) {
    const emptyMsg = document.createElement("li");
    emptyMsg.className = "empty-message";
    emptyMsg.textContent = "パーツがありません";
    listEl.appendChild(emptyMsg);
    return;
  }

  items.forEach((name, index) => {
    const li = document.createElement("li");
    li.className = "part-item";

    const span = document.createElement("span");
    span.className = "part-name";
    span.textContent = name;

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-btn";
    delBtn.textContent = "×";
    delBtn.title = `${name} を削除`;
    delBtn.addEventListener("click", () => {
      partsData[category].splice(index, 1);
      saveParts();
      renderPartList(category);
    });

    li.appendChild(span);
    li.appendChild(delBtn);
    listEl.appendChild(li);
  });
}

function renderAllLists() {
  ["main", "assist", "over", "metal"].forEach(renderPartList);
}

document.querySelectorAll(".add-form").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const category = form.dataset.category;
    const input = form.querySelector("input");
    const newName = input.value.trim();

    if (!newName) return;

    if (partsData[category].includes(newName)) {
      alert(`「${newName}」はすでに登録されています。`);
      return;
    }

    partsData[category].push(newName);
    saveParts();
    renderPartList(category);
    input.value = "";
    input.focus();
  });
});

resetDefaultBtn.addEventListener("click", () => {
  if (confirm("パーツ一覧を初期状態に戻しますか？\n（追加・削除した内容はリセットされます）")) {
    partsData = structuredClone(DEFAULT_PARTS);
    saveParts();
    renderAllLists();
  }
});

expandToggle.addEventListener("change", updateModeDisplay);
generateBtn.addEventListener("click", generateCombination);

renderAllLists();
updateModeDisplay();