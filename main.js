const sectionForm = document.querySelector("section.form");
const sectionGame = document.querySelector("section.game");
const form = document.querySelector("form");

form.onsubmit = (e) => {
    e.preventDefault();

    const formdata = new FormData(e.currentTarget);
    generateGame(Number(formdata.get("row")), Number(formdata.get("col")));
}


const data = [];
// let c, ctx;
let move = 0;
let selectedCell = {
    element: null,
    direction: null,
};

const marked = {};

function generateGame(rows, cols) {
    const table = document.querySelector("table");
    for (let r = 0; r < rows; r++) {
        const row = [];
        const tr = document.createElement("tr");
        for (let c = 0; c < cols; c++) {
            const td = document.createElement("td");

            const lines = [];
            if (c === 0) {
                lines.push("left");
            }
            if (c === cols - 1) {
                lines.push("right");
            }

            if (r === 0) {
                lines.push("top");
            }
            if (r === rows - 1) {
                lines.push("bottom");
            }


            row.push(lines); // left top right bottom
            tr.appendChild(td);

            td.setAttribute("data-row", r);
            td.setAttribute("data-col", c);
            td.onclick = handleClick;
        }

        data.push(row);
        table.appendChild(tr);
    }

    sectionForm.classList.remove("selected");
    sectionGame.classList.add("selected");

    const button = sectionGame.querySelector("button");
    button.onclick = handleNext;
}

function handleClick(e) {
    const { currentTarget } = e;
    if (currentTarget.hasAttribute("disabled")) return;

    const r = Number(currentTarget.getAttribute("data-row"));
    const c = Number(currentTarget.getAttribute("data-col"));
    if (marked[r + "." + c]) return;

    let directions = getAvailable(r, c);

    let directionIndex = 0;

    if (selectedCell.element && selectedCell.direction) {
        if (selectedCell.element === currentTarget) {
            const currentIndex = directions.findIndex(v => v === selectedCell.direction);
            directionIndex = (currentIndex + 1) % directions.length;
        }

        selectedCell.element.removeAttribute(selectedCell.direction);
    }

    currentTarget.toggleAttribute(directions[directionIndex]);
    selectedCell.element = currentTarget;
    selectedCell.direction = directions[directionIndex];
}

function handleNext() {
    if (!selectedCell.element) return;
    if (!selectedCell.direction) return;

    const playerColor = (move % 2 === 0) ? "blue" : "red";
    move++;
    const playerSpan = document.querySelector("span.player");
    playerSpan.innerHTML = `Player #${(move % 2) + 1}`;

    playerSpan.className = "player " + ((move % 2 === 0) ? "blue" : "red");

    const r = Number(selectedCell.element.getAttribute("data-row"));
    const c = Number(selectedCell.element.getAttribute("data-col"));

    // data[r][c] = selectedCell.getAttribute("direction");
    data[r][c].push(selectedCell.direction);

    selectedCell.element.toggleAttribute(selectedCell.direction);
    selectedCell.element.toggleAttribute("data-" + selectedCell.direction);

    // get area 
    const area = getArea(r, c);
    if (area) {
        area.forEach(a => {
            marked[a[0] + "." + a[1]] = playerColor;

            const elm = document.querySelector(`td[data-row="${a[0]}"][data-col="${a[1]}"]`);
            if (!elm) return console.log('could not find cell', a);

            elm.classList.add("marked", playerColor);

        });
    }

    selectedCell.element = null;
    selectedCell.direction = null;
}

function getAvailable(row, col) {
    let directions = [];

    if (col > 0 && !(data[row][col - 1].includes("right") || data[row][col].includes("left"))) directions.push("left");
    if (row > 0 && !(data[row - 1][col].includes("bottom") || data[row][col].includes("top"))) directions.push("top");
    if (col < (data[0].length - 1) && !(data[row][col + 1].includes("left") || data[row][col].includes("right"))) directions.push("right");
    if (row < (data.length - 1) && !(data[row + 1][col].includes("top") || data[row][col].includes("bottom"))) directions.push("bottom");

    return directions;
}

function getLines(row, col) {
    let directions = [];

    if (data[row][col].includes("left") || (col > 0 && data[row][col - 1].includes("right"))) directions.push("left");
    if (data[row][col].includes("right") || (col < (data[0].length - 1) && data[row][col + 1].includes("left"))) directions.push("right");
    if (data[row][col].includes("top") || (row > 0 && data[row - 1][col].includes("bottom"))) directions.push("top");
    if (data[row][col].includes("bottom") || (row < (data.length - 1) && data[row + 1][col].includes("top"))) directions.push("bottom");

    return directions;
}

function getArea(row, col) {
    const lastDirection = data[row][col][data[row][col].length - 1];

    const seeds = [];
    if (lastDirection === "left") { seeds.push([row, col]); seeds.push([row, col - 1]); }
    if (lastDirection === "right") { seeds.push([row, col]); seeds.push([row, col + 1]); }
    if (lastDirection === "top") { seeds.push([row, col]); seeds.push([row - 1, col]); }
    if (lastDirection === "bottom") { seeds.push([row, col]); seeds.push([row + 1, col]); }

    const totalUnmarked = data.length * data[0].length - Object.keys(marked).length;

    const areas = seeds
        .filter(([r, c]) => r >= 0 && r < data.length && c >= 0 && c < data[0].length && !marked[r + "." + c])
        .map(([r, c]) => floodFill(r, c))
        .sort((a, b) => a.length - b.length);

    if (!areas.length || areas[0].length === totalUnmarked) return null;

    return areas[0];
}
function floodFill(startRow, startCol) {
    const visited = new Set();
    const queue = [[startRow, startCol]];

    while (queue.length > 0) {
        const [r, c] = queue.shift();
        const key = r + "." + c;
        if (visited.has(key)) continue;
        if (marked[r + "." + c]) continue;

        visited.add(key);

        const lines = getLines(r, c);

        if (!lines.includes("top")) queue.push([r - 1, c]);
        if (!lines.includes("bottom")) queue.push([r + 1, c]);
        if (!lines.includes("left")) queue.push([r, c - 1]);
        if (!lines.includes("right")) queue.push([r, c + 1]);
    }

    return [...visited].map(key => key.split(".").map(Number));
}
