const projects = [
  { title: "MOSFET Amplifier", topic: "Analog circuits" },
  { title: "BJT Amplifier", topic: "Analog circuits" },
  { title: "TCAD Simulation", topic: "Semiconductor simulation" },
  { title: "Verilog CPU Design", topic: "Hardware description" },
  { title: "Digital System Design", topic: "Digital logic" },
  { title: "RLC Circuit Analysis", topic: "Circuit analysis" },
];

function mergeSort(items, compare) {
  const result = items.slice();
  const buffer = new Array(result.length);

  function sortRange(start, end) {
    if (end - start < 2) return;

    const middle = Math.floor((start + end) / 2);
    sortRange(start, middle);
    sortRange(middle, end);

    let left = start;
    let right = middle;
    for (let index = start; index < end; index++) {
      if (right === end || (left < middle && compare(result[left], result[right]) <= 0)) {
        buffer[index] = result[left++];
      } else {
        buffer[index] = result[right++];
      }
    }
    for (let index = start; index < end; index++) {
      result[index] = buffer[index];
    }
  }

  sortRange(0, result.length);
  return result;
}

function bubbleSort(items, compare) {
  const result = items.slice();
  for (let end = result.length - 1; end > 0; end--) {
    let swapped = false;
    for (let index = 0; index < end; index++) {
      if (compare(result[index], result[index + 1]) > 0) {
        [result[index], result[index + 1]] = [result[index + 1], result[index]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return result;
}

const titleOrder = new Intl.Collator("en");
const projectComparators = {
  ascending: (first, second) => titleOrder.compare(first.title, second.title),
  descending: (first, second) => titleOrder.compare(second.title, first.title),
};
const sortButtons = document.querySelectorAll("[data-sort]");
const projectList = document.querySelector("#project-list");
const sortStatus = document.querySelector("#sort-status");

function renderProjects(order) {
  const ordered = mergeSort(projects, projectComparators[order]);
  projectList.replaceChildren(...ordered.map(({ title, topic }) => {
    const card = document.createElement("li");
    card.className = "project";
    const heading = document.createElement("h3");
    heading.textContent = title;
    const category = document.createElement("p");
    category.textContent = topic;
    card.append(heading, category);
    return card;
  }));

  sortButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.sort === order)));
  sortStatus.textContent = order === "ascending"
    ? "Showing projects in alphabetical order."
    : "Showing projects in reverse alphabetical order.";
}

sortButtons.forEach(button => button.addEventListener("click", () => renderProjects(button.dataset.sort)));
renderProjects("ascending");

function createShuffledDataset(size) {
  const data = Array.from({ length: size }, (_, index) => index);
  for (let index = size - 1; index > 0; index--) {
    const pick = Math.floor(Math.random() * (index + 1));
    [data[index], data[pick]] = [data[pick], data[index]];
  }
  return data;
}

const compareNumbers = (first, second) => first - second;
const sizeInput = document.querySelector("#sample-size");
const runButton = document.querySelector("#run");
const benchmarkStatus = document.querySelector("#benchmark-status");
const mergeTime = document.querySelector("#merge-time");
const bubbleTime = document.querySelector("#bubble-time");

function timeSort(algorithm, data) {
  const start = performance.now();
  const sorted = algorithm(data, compareNumbers);
  const duration = performance.now() - start;
  if (sorted.length !== data.length || !sorted.every((value, index) => value === index)) {
    throw new Error("The algorithm returned an incorrect result.");
  }
  return duration;
}

sizeInput.addEventListener("change", () => {
  mergeTime.textContent = bubbleTime.textContent = "—";
  benchmarkStatus.textContent = "";
});

runButton.addEventListener("click", () => {
  const size = Number(sizeInput.value);
  const data = createShuffledDataset(size);
  const timings = { merge: [], bubble: [] };

  try {
    for (let run = 0; run < 5; run++) {
      if (run % 2 === 0) {
        timings.merge.push(timeSort(mergeSort, data));
        timings.bubble.push(timeSort(bubbleSort, data));
      } else {
        timings.bubble.push(timeSort(bubbleSort, data));
        timings.merge.push(timeSort(mergeSort, data));
      }
    }
    mergeTime.textContent = mergeSort(timings.merge, compareNumbers)[2].toFixed(3) + " ms";
    bubbleTime.textContent = mergeSort(timings.bubble, compareNumbers)[2].toFixed(3) + " ms";
    benchmarkStatus.textContent = "Both algorithms correctly sorted " + size.toLocaleString("en") + " values in all five runs.";
  } catch (error) {
    mergeTime.textContent = bubbleTime.textContent = "—";
    benchmarkStatus.textContent = error.message;
  }
});
