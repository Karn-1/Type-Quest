const textCont = document.querySelector('.toshowText');

let popup = document.querySelector('#popup');

let Selected= document.querySelector('#WordsSelector');

let SelectedWords = 0;

let TextContent;
let ogText;   

// Now we will get the text what to write from the api call (history/story/etc.)
async function GetTextForType() {
  let data = await fetch('https://shortstories-api.onrender.com/');
  data = await data.json();
  let story = data.story;

  console.log(story.length)

  SelectedWords = Number(Selected.value);

  if(SelectedWords !== 10000){
    // SelectedWords = Number(SelectedWords);
    let words = story.split(" ");
    story = words.slice(0, SelectedWords).join(" ") + "..."; 
  }
  console.log(SelectedWords)

  TextContent = story;
  ogText = story;  
  console.log(TextContent);
  return story;
}

// now we have the text now we check what the user type and on basis of that we will make the letter blackout or can say delete them 

const CompletedText = "";

let FirstChracterTime = 0;
let LastCharactTime = 0;

const Startbtn = document.querySelector('.startbtn')
const endbtn = document.querySelector('.endbtn')

const highlight = document.querySelector('.forHighlight');

const timeShow = document.querySelector('.timeShow')

// ---------------- Timer Variables ----------------
let timerInterval = null;   // reference for setInterval
let elapsedTime = 0;        // total time in ms

// Start the timer
function startTimer() {
  stopTimer(); // safety clear
  elapsedTime = 0;
  timeShow.textContent = "Time: 0.00s";

  timerInterval = setInterval(() => {
    elapsedTime += 100; // update every 100ms
    timeShow.textContent = `Time: ${(elapsedTime/1000).toFixed(2)}s`;
  }, 100);
}

// Stop the timer
function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

// Reset the timer
function resetTimer() {
  stopTimer();
  elapsedTime = 0;
  timeShow.textContent = "Time: 0.00s";
}
// -------------------------------------------------

// store a reference to any popup Enter listener so we can remove it later
let popupListenerRef = null;

// ----------------- helper to ensure there's a text node after the highlight span -----------------
// (This avoids errors when we try to access highlight.nextSibling.textContent)
if (!highlight.nextSibling) {
  // create an empty text node to hold the rest of the text
  highlight.parentNode.appendChild(document.createTextNode(''));
}
// -------------------------------------------------------------------------------------------------

// for highlighting the first character 
function HighlightText() {
    if (!TextContent) return; //when no text dont do anything 
    let firstch = TextContent[0] || ''; // first character or empty
    let rest = TextContent.substring(1); // rest of the string
    
    // If the character is a space, show a placeholder _ but keep the actual value
    highlight.textContent = (firstch === " ") ? "_" : firstch;

    // set the rest of the text next to the highlight span
    // ensure nextSibling exists (we created it earlier if missing)
    highlight.nextSibling.textContent = rest;
}


let GameStatus = false;


// show popup and attach one-time Enter listener to restart the game
function showPopupAndWaitForEnter() {
  // ensure previous popup listener removed (safety)
  if (popupListenerRef) {
    window.removeEventListener('keydown', popupListenerRef);
    popupListenerRef = null;
  }

  popup.style.display = "block";

  // stop the typing listener so only Enter will restart
  window.removeEventListener('keydown', handleKeys);
  GameStatus = false;

  // one-time handler for Enter to restart the game
  popupListenerRef = function onEnterToRestart(e) {
    if (e.key === "Enter") {
      popup.style.display = "none";
      // cleanup this listener
      window.removeEventListener('keydown', popupListenerRef);
      popupListenerRef = null;
      // restart game
      StartGame();
    }
  };

  window.addEventListener('keydown', popupListenerRef);
}

function handleKeys(event){
  // console.log(event)
  // if game is not active, ignore typing (except if popup listeners are active separately)
  if (!GameStatus) return;

  let typedKey =  event.key;  // key that been pressed
  let startingChar = TextContent[0];  // starting charcter ka equal hi hona chahiya then only remove it 
  // console.log(startingChar)
  if( typedKey === startingChar ){
    // ----------------------------------------------------------------------------
    // only first time when character pressed it been updated 
    if(FirstChracterTime == 0) FirstChracterTime = event.timeStamp;
    //-----------------------------------------------------------------------------

    // remove the character and then just show the rest 
    TextContent = TextContent.substring(1); // beside form the first character contains all other characters 
    HighlightText();  // update highlight correctly
    
    //------------------------------Time when last character pressed-----------------------------------
    if( TextContent.length === 0){
      LastCharactTime = event.timeStamp;
      stopTimer(); // stop the live timer
      // calling the function that can restart the game when click on the enter 
      // (show popup and wait for Enter)
      showPopupAndWaitForEnter();
    }
    
    //-------------------------------------------------------------
  }

  if( TextContent.length === 0 ){
      // set last time (if not set already) and show the time taken
      if (LastCharactTime === 0) LastCharactTime = event.timeStamp;
      timeShow.textContent = `Completed in ${((LastCharactTime-FirstChracterTime)/(1000)).toFixed(2)} seconds`;
  }
}

async function StartGame(){

  //  when start game again api call and give the text in it 
    await GetTextForType();  
    timeShow.innerHTML = '';
    // reset timers
    FirstChracterTime = 0;
    LastCharactTime = 0;
    resetTimer();   // reset timer when new game starts
    startTimer();   // start live ticking timer

    // ensure any popup Enter listener is removed so popup won't reappear immediately
    if (popupListenerRef) {
      window.removeEventListener('keydown', popupListenerRef);
      popupListenerRef = null;
    }

    TextContent = ogText;

    // reset DOM text safely: keep the highlight span and update the rest text node
    // ensure the rest text node exists
    if (!textCont.childNodes[1]) {
      textCont.appendChild(document.createTextNode(ogText.substring(1)));
    } else {
      textCont.childNodes[1].textContent = ogText.substring(1);
    }
    
    // hide any popup on start (so user must click Start to begin)
    if (popup) popup.style.display = "none";

    GameStatus = true;
    HighlightText(); // reset highlight

    // avoid adding duplicate handlers
    window.removeEventListener('keydown', handleKeys);
    window.addEventListener('keydown' , handleKeys);
}

function EndGame(){
    stopTimer();  // stop counting when ended
    timeShow.innerHTML = '';
    GameStatus = false;
    window.removeEventListener("keydown",handleKeys)

    // reset text content so next Start will fetch new story
    TextContent = "";
    ogText = "";

    // show popup telling user to click Start to continue 
    if (popup) {
      popup.textContent = "Game Ended. Click Start for Next Story.";
      popup.style.display = "block";
    }

    // (we want Start button click to hide it)
    if (popupListenerRef) {
      window.removeEventListener('keydown', popupListenerRef);
      popupListenerRef = null;
    }
}


// Start button behavior (only start if not already running)
Startbtn.addEventListener('click', function(e){
    if(!GameStatus){  // if previous status is false then only run this code 
        // clicking Start must hide the popup and resume the game
        if (popup) popup.style.display = "none";
        StartGame();
    }
})    

// End button behavior
endbtn.addEventListener('click' , ()=>{
    // if user clicks End before completing typing, show a message asking them to click Start to replay
    if (TextContent && TextContent.length > 0) {
      popup.textContent = "God may blast you. Click Start for Next Story.";
      popup.style.display = "block";
    } else {
      // generic end message
      popup.textContent = "Game stopped. Click Start to play again.";
      popup.style.display = "block";
    }
    EndGame();
})    


function StartGameOnEnterClick(event){
  // NOTE: This function is no longer used as the direct key handler for restarting.
  // Kept for reference / compatibility with your comments.
  
  // now show it to user 
  popup.style.display = "block";
  
  if(event.key === "Enter"){
    popup.style.display = "none";
    StartGame();
  }
}
