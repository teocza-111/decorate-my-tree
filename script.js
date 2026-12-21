const firebaseConfig = {
  apiKey: "AIzaSyB6kw2YWel7Re42dBvIRCVWypfaI9TCIio",
  authDomain: "decorate-my-tree-dafb9.firebaseapp.com",
  databaseURL: "https://decorate-my-tree-dafb9-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "decorate-my-tree-dafb9",
  storageBucket: "decorate-my-tree-dafb9.firebasestorage.app",
  messagingSenderId: "811523355639",
  appId: "1:811523355639:web:d2ed6b6be78b760d7574f2"
};

firebase.initializeApp(firebaseConfig);
const notebook = firebase.database().ref("gifts");
 
 
const tree = document.getElementById("tree");
const count = document.getElementById("count");
const hint = document.getElementById("hint");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");
 
const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const formCancel = document.getElementById("formCancel");
 
const readBox = document.getElementById("readBox");
const readGift = document.getElementById("readGift");
const readMessage = document.getElementById("readMessage");
const readDrawing = document.getElementById("readDrawing");
const readName = document.getElementById("readName");
const closeButton = document.getElementById("closeButton");
const drawingCanvas = document.getElementById("drawingCanvas");
const drawingContext = drawingCanvas.getContext("2d");
const drawingColor = document.getElementById("drawingColor");
const clearDrawing = document.getElementById("clearDrawing");
 
 
let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;
let drawing = false;
let drawingStarted = false;

function resetDrawing() {
    drawingContext.fillStyle = "white";
    drawingContext.fillRect(0, 0, drawingCanvas.width, drawingCanvas.height);
    drawingStarted = false;
}

resetDrawing();

function canvasPoint(event) {
    const box = drawingCanvas.getBoundingClientRect();
    return {
        x: (event.clientX - box.left) * drawingCanvas.width / box.width,
        y: (event.clientY - box.top) * drawingCanvas.height / box.height
    };
}

drawingCanvas.addEventListener("pointerdown", function (event) {
    drawing = true;
    drawingStarted = true;
    drawingCanvas.setPointerCapture(event.pointerId);
    const point = canvasPoint(event);
    drawingContext.beginPath();
    drawingContext.moveTo(point.x, point.y);
});

drawingCanvas.addEventListener("pointermove", function (event) {
    if (!drawing) return;
    const point = canvasPoint(event);
    drawingContext.strokeStyle = drawingColor.value;
    drawingContext.lineWidth = 4;
    drawingContext.lineCap = "round";
    drawingContext.lineJoin = "round";
    drawingContext.lineTo(point.x, point.y);
    drawingContext.stroke();
});

drawingCanvas.addEventListener("pointerup", function () {
    drawing = false;
});

drawingCanvas.addEventListener("pointercancel", function () {
    drawing = false;
});

clearDrawing.addEventListener("click", resetDrawing);

function showGift(gift) {
    const image = document.createElement("img");
    image.src = gift.picture;
    image.className = "gift";
    image.style.left = gift.x + "%";
    image.style.top = gift.y + "%";
 
    image.addEventListener("click", function () {
        readGift.src = gift.picture;
        readMessage.textContent = gift.message;
        readMessage.hidden = !gift.message;
        readName.textContent = "from " + gift.name;
        if (gift.drawing) {
            readDrawing.src = gift.drawing;
            readDrawing.hidden = false;
        } else {
            readDrawing.removeAttribute("src");
            readDrawing.hidden = true;
        }
        readBox.showModal();
    });
 
    tree.appendChild(image);
 
    giftCount = giftCount + 1;
    count.textContent = "gifts: " + giftCount;
}
 
 
notebook.on("child_added", function (snapshot) {
    showGift(snapshot.val());
});
 
 
hangButton.addEventListener("click", function (event) {
    event.stopPropagation();
    placing = true;
    tree.classList.add("placing");
    hint.hidden = false;
    hangButton.hidden = true;
    cancelButton.hidden = false;
});
 
function stopPlacing() {
    placing = false;
    tree.classList.remove("placing");
    hint.hidden = true;
    hangButton.hidden = false;
    cancelButton.hidden = true;
}
 
cancelButton.addEventListener("click", stopPlacing);
 
 
tree.addEventListener("click", function (event) {
    if (!placing) return;
    if (event.target.closest("button")) return;
 
    const box = tree.getBoundingClientRect();
    tapX = Math.round((event.clientX - box.left) / box.width * 100);
    tapY = Math.round((event.clientY - box.top) / box.height * 100);
 
    stopPlacing();
    resetDrawing();
    messageInput.value = "";
    writeBox.showModal();
});
 
 
form.addEventListener("submit", function (event) {
    event.preventDefault();
    const picture = form.querySelector("input[name='gift']:checked").value;
    const message = messageInput.value.trim();

    if (!message && !drawingStarted) {
        messageInput.setCustomValidity("Write a message or make a drawing.");
        messageInput.reportValidity();
        return;
    }

    const gift = {
        name: nameInput.value.trim(),
        message: message,
        picture: picture,
        x: tapX,
        y: tapY
    };

    if (drawingStarted) {
        const smallCanvas = document.createElement("canvas");
        smallCanvas.width = 140;
        smallCanvas.height = 90;
        const smallContext = smallCanvas.getContext("2d");
        smallContext.fillStyle = "white";
        smallContext.fillRect(0, 0, smallCanvas.width, smallCanvas.height);
        smallContext.drawImage(drawingCanvas, 0, 0, smallCanvas.width, smallCanvas.height);
        gift.drawing = smallCanvas.toDataURL("image/jpeg", 0.55);
    }

    notebook.push(gift);
 
    messageInput.value = "";
    resetDrawing();
    writeBox.close();
});
 
messageInput.addEventListener("input", function () {
    messageInput.setCustomValidity("");
});
 
formCancel.addEventListener("click", function () {
    resetDrawing();
    writeBox.close();
});
 
closeButton.addEventListener("click", function () {
    readBox.close();
});