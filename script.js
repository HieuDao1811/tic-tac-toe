import { input1, input2 } from "./constants.js";

function createPlayer(name, mark) {
  return { name, mark };
};

const GameBoard = (() => {
  let board = ["","","","","","","","",""];

  const getBoard = () => board;

  const placeMark = (index, mark) => {
    if(board[index] !== "") return false;
    board[index] = mark;
    return true;
  }

  const reset = () => {
    for(let i=0; i<board.length; i++) {
      board[i] = "";
    }
  }

  return { getBoard, placeMark, reset };
})();

// GameBoard.placeMark(1, "X");
// console.log(GameBoard.getBoard());
// GameBoard.reset();
// console.log(GameBoard.getBoard());

const GameController = (() => {
  let player1 = null;
  let player2 = null;
  let currentPlayer = null;
  let winner = null;
  let gameOver = false;
  let WinningCombos = [
    [0,1,2],
    [3,4,5],
    [6,7,8],
    [0,3,6],
    [1,4,7],
    [2,5,8],
    [0,4,8],
    [2,4,6]
  ];

  const init = () => {
    player1 = createPlayer(input1.value.trim() || "Người chơi 1", "X");
    player2 = createPlayer(input2.value.trim() || "Người chơi 2", "O");
    currentPlayer = player1;
    winner = null;
    gameOver = false;
    GameBoard.reset();
  };

  const switchPlayerTurn = () => {
    if(currentPlayer===player1) currentPlayer=player2;
    else currentPlayer=player1; 
  }

  const checkWinner = () => {
    let board = GameBoard.getBoard();
    for(let combo of WinningCombos) {
      const [a,b,c] = combo;
      if(board[a]!=="" && board[a]===board[b] && board[a]===board[c]) {
        winner = currentPlayer;
        gameOver = true;
        return true;
      }
    }
    return false;
  }

  const checkDraw = () => {
    let board = GameBoard.getBoard();
    let isDraw = board.every(item => {
      return item !== "";
    });
    if(isDraw) {
      gameOver = true;
      return true;
    }
    return false;
  }
  
  const playRound = (index) => {
    if(gameOver) return false;

    const success = GameBoard.placeMark(index, currentPlayer.mark);
    if(!success) return false;

    if(checkWinner()) return true;
    if(checkDraw()) return true;

    switchPlayerTurn();
    return true;
  }

  const getCurrentPlayer = () => currentPlayer;
  const getWinner = () => winner;
  const isGameOver = () => gameOver;
  const getPlayers = () => ({ player1, player2 });

  return { init,playRound,getCurrentPlayer,getWinner,isGameOver,getPlayers }
})(); 

const DisplayController = (() => {
  const cells = document.querySelectorAll(".cell");
  const statusText = document.querySelector("#status");
  const startBtn = document.querySelector("#start-btn");
  const resetBtn = document.querySelector("#reset-btn");

  let started = false;

  const renderBoard = () => {
    let board = GameBoard.getBoard();
    cells.forEach((cell, index) => {
      cell.textContent = board[index];
    });
  }

  const renderStatus = () => {
    if(!started) {
      statusText.textContent = "Nhập tên người chơi rồi chọn Start";
      return;
    }

    const winner = GameController.getWinner();
    const gameOver = GameController.isGameOver();
    const currentPlayer = GameController.getCurrentPlayer();

    if(winner) {
      statusText.textContent = `${winner.name} thắng !!!`;
      return;
    }

    if(gameOver) {
      statusText.textContent = "Hòa!!!";
      return;
    }

    statusText.textContent = `Lượt của ${currentPlayer.name}: ${currentPlayer.mark}`;
  }

  const handleCellClick = (e) => {
    if(!started) return;

    const index = Number(e.currentTarget.dataset.index);
    const success = GameController.playRound(index);

    if (!success) return;

    renderBoard();
    renderStatus();
  }

  const startGame = () => {
    GameController.init();
    started = true;
    renderBoard();
    renderStatus();
  };

  const resetGame = () => {
    GameController.init();
    started = true;
    renderBoard();
    renderStatus();
  };

  const bindEvents = () => {
    cells.forEach((cell) => {
      cell.addEventListener("click", handleCellClick);
    });

    startBtn.addEventListener("click", startGame);
    resetBtn.addEventListener("click", resetGame);
  };

  const init = () => {
    bindEvents();
    renderBoard();
    renderStatus();
  };

  return {
    init,
    renderBoard,
    renderStatus
  };
})();

DisplayController.init();