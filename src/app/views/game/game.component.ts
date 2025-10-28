import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-game',
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.scss']
})
export class GameComponent implements OnInit {

  constructor(private router:Router){ }

/////////////////// IMPORTANT ///////////////////
/////////////////// IMPORTANT ///////////////////
/* 
  Known bugs/issues
  06/06/22:
  -Not able to evaluate status of cells - FIXED
  -Bombs disappear when more than one is flagged at the same time - FIXED
  -Time shows random number when stopped by bomb explosions - FIXED
  -Bomb explodes even with a flag - NOT FIXED
  07/06/22:
  -Bomb explodes even with a flag - FIXED
  -Cell background color changes entire grid on click - FIXED
  -Unecessary flag comparison in AdjacentCellScan - FIXED
  -AdjacentCellsScan changed to implement object - NOT FIXED
  -Reveal grid - TO DO AFTER SCAN IS FIXED
  08/06/22:
  -AdjacentCellsScan changed to implement object - FIXED
  -Bombs that have are flagged do not explode on loss - FIXED
  -Reveal grid - TO DO 

  //Extras
  -Flag that its a bomb doesn't explode when other bomb is activated - Not really a bug, but might be cool ?
  -Bomb can explode and can be enexploded - Not fixed
  -Bomb exploded can be exploded again and explodes other bombs that were normal bombs - Doesn't matter tho 
*/
/////////////////// IMPORTANT ///////////////////
/////////////////// IMPORTANT ///////////////////

  //---------------------------------//
  //            Variables            //
  //---------------------------------//

  // @ts-ignore
  items:string = JSON.parse(localStorage.getItem("Settings"));
  s = this.items[0].split(":");

  ncols:number = Number(this.s[0]);
  nlines:number = Number(this.s[1]);
  multi:number[][] | any[][] = [];
  tempx:any[]=[] ;
  a:any = "💣";
  nbombs = Number(this.s[2]);
  bomx = 0;
  bomy = 0;
  bombs:any;
  score = this.nbombs;
  timerstatus:boolean = false;
  smile:string = "🙃";
  winCondition:boolean = false;
  timercount:number = 0;
  scoreValue:number = 0;

  pcounter = 0;
  counter = 0;
  mcounter = 0;
  fmcounter = 0;
  timer:any;

  Cell:{
    isOpened: boolean,
    isBomb: boolean,
    isFlagged: Boolean,
    bombScan: number,
    posY: number;
    posX: number;
  }[] = [];

  //-----------------------------------------------------------------//
  //             Init - Please avoid code dumping here!              //
  //-----------------------------------------------------------------//

  ngOnInit(): void 
  {
    //User must accept Terms and conditions before playing - accepted once by the user
    if(localStorage.getItem("TermsConditions") == "false")
    {    
      if(confirm("To start the game please accept these Terms and Conditions:\nYou acknowledge that you have read and understood this privacy policy. If you do not agree with this privacy policy, you must not use this Minesweeper App.\nIf you change your mind in the future, you may withdraw your consent to use of your personal information in accordance with this policy.\nYOU AGREE THAT IF YOU ARE UNDER THE AGE OF 18 OR WHATEVER IS THE AGE OF LEGAL MAJORITY WHERE YOU ACCESS THE SERVICES, YOU REPRESENT THAT YOUR LEGAL GUARDIAN HAS READ, UNDERSTOOD, AND AGREED TO THIS POLICY.\nIn this Minesweeper App, we know your privacy is very important to you, so please take the time to carefully read our privacy policy.\nOur policy is designed to help you understand:\n   - What information do we collect about you;\n   - How will we use the information about you;\n   - Who do we share your information with;\n   - How long do we keep hold of your information;\n   - How can I exercise my rights over my information;\n   - Dispute Resolution;\n   - How will we notify you of changes;\n   - Contact Information"))
      {
      this.CreateGrid();
      localStorage.setItem("TermsConditions", "true");
      }
      else
      {
        alert("Please accept our Terms and Conditions.");
        this.router.navigate(["/login"]);
      }
    }
    else
    {
      this.CreateGrid();
    }
  }
  //---------------------------------//
  //            Functions            //
  //---------------------------------//

  CreateGrid()
  {
    //Cycle through the array to create the number of selected lines
    for(let i=0;i<this.nlines;i++)
    {
      this.a = " ";
      this.tempx.push(this.a);
    }

    //Cycle through the array to create the number of selected columns
    for(let i=0;i<this.ncols;i++)
    {
      this.multi.push([1])
    }

    //Cycle through the array to display the number of selected lines and columns
      for(let i=0;i<this.multi.length;i++)
      {
        for(let j=0;j<this.tempx.length;j++)
        {
          this.multi[i][j] = this.tempx[this.a]; 

          //Push all cells into Cell array of objects with Y and X values of position
          const cell = { isOpened: false, isBomb: false, isFlagged: false, bombScan: 0, posY: i, posX: j };
          this.Cell.push(cell);5
        }
      }

      setTimeout(() => {
      //Create the number of selected bombs and place them on random positions
      for(let v = 0; v < this.nbombs; v++) 
      {       
        this.bomx = Math.floor(Math. random() * (this.nlines));
        this.bomy = Math.floor(Math. random() * (this.ncols));

        //If there's already a bomb on cell don't place bomb, else place bomb
        if(this.multi[this.bomy][this.bomx] == "")
        {
          v--;
        }
        else
        {
          this.multi[this.bomy][this.bomx] = "";

          //Change isBomb status on object
          this.bombs = this.Cell.find((obj) => {
            return obj.posY === this.bomy && obj.posX === this.bomx;
          });

          if (this.bombs) 
          {
            //status of isBomb changed to true to all cells with bombs
            this.bombs.isBomb = true;
          
          }
        }
      
      }
    }, 500)

    //Check the grid for cells with bombs and mark them as bombs in their correspondent Cell object
      setTimeout(() => {
      for(let i=0;i<this.multi.length;i++)
      {
        for(let j=0;j<this.tempx.length;j++)
        {
          const c = this.GetObjectFromCell(i,j);
          if (c) {
            if (!c.isBomb)
            {
              const b = this.AdjacentCellsScan(i,j);
              if(b != 0)
              c.bombScan = b;
              this.ChangeCellNumberColor(i,j);

            }
          }
        }
      }
    }, 700)

    setTimeout(() => {
      alert("To start the game click on one of the cells.\nFor more information on how to play the game please visit: https://en.wikipedia.org/wiki/Minesweeper_(video_game)");
    }, 500);
  }

  //Function that runs every time a cell is clicked 
  //(initialized with x and y from ngFor indexes - *refer to HTML*)
  ClickCell(y:number, x:number)
  {
    if(this.timerstatus == false){
      this.Timer(this.counter); //Start timer on first cell click
      this.timerstatus = true;
    }
    
    const c = this.GetObjectFromCell(y, x);

    if(c)
    {
      if (!c.isOpened && !c.isFlagged) //If cell is opened or flagged cannot be opened. Unopened cells call the RecurviseAdjacentCellReveal on click and reveal part of the grid
      {
        this.RecursiveAdjacentCellReveal(y, x);
      }
    }

    //If bomb is clicked, all bombs explode, game over
    if(c?.isBomb == true && c.isFlagged == false)
    {
      //Go through the Cell array of objects and 
      //explode all objects that are flagged as bombs 
      this.smile = "🧵💀🪑"

      this.Cell.forEach(e => {
        if(e.isBomb == true) { 
          this.multi[e.posY][e.posX] = "💥" 
        };
      });

      clearInterval(this.timer) //Stops timer

      //Atribute a score value when the player loses the game
      this.scoreValue = (this.nbombs - (this.timercount * 2));
      localStorage.setItem("score", JSON.stringify(this.scoreValue));

      setTimeout(() => {
        this.router.navigate(["/scoreboard"])
      }, 2000);
    }

    this.winClick();
  }

  //Function that recursively reveal the grid on click
  RecursiveAdjacentCellReveal(y:number, x:number)
  {
    //Center
    const C = this.GetObjectFromCell(y, x);
    if(!C?.isBomb && !C?.isFlagged)
    {
      this.GetObjectFromCellChangeStatus(y, x, "isOpened", true);
      if(this.GetObjectFromCell(y, x)?.bombScan != 0)
      {
        this.multi[y][x] = this.GetObjectFromCell(y, x)?.bombScan;
      }
      else
      {
        this.multi[y][x] = undefined;
      }
    }

    //Recursivity starts here <--
    if(!C?.isBomb)
    {
      if(C?.bombScan == 0)
      {
        //N
        const N = this.GetObjectFromCell(y-1, x);
        if(N && N.posY >= 0)
        {
          if(!N.isBomb && !N.isFlagged)
          {
            //call open only if it's 0
            this.multi[y-1][x] = N.bombScan;
            if(N.bombScan == 0)
            {
              this.ClickCell(y-1, x); 
              //Checks if the current bomb scan is 0 and recursively calls the ClickCell fucntion (repeats for all the 8 adjacent cells from the clicked cell)
              this.multi[y-1][x] = undefined;
            }
            this.GetObjectFromCellChangeStatus(y-1, x, "isOpened", true);
          }
        }
        //S
        const S = this.GetObjectFromCell(y+1, x);
        if(S && S.posY <= this.ncols)
        if(!S.isBomb && !S.isFlagged)
        {
          this.multi[y+1][x] = S.bombScan;
          if(S.bombScan == 0)
          {
            this.ClickCell(y+1,x)
            this.multi[y+1][x] = undefined;
          }
          this.GetObjectFromCellChangeStatus(y+1, x, "isOpened", true);  
        }

        //W
        const W = this.GetObjectFromCell(y, x+1);
        if(W && W.posX < this.nlines)
        if(!W.isBomb && !W.isFlagged)
        {
          this.multi[y][x+1] = W.bombScan;
          if(W.bombScan == 0)
          {
            this.ClickCell(y, x+1);
            this.multi[y][x+1] = undefined;
          }
          this.GetObjectFromCellChangeStatus(y, x+1, "isOpened", true);  
        }
          
        //E
        const E = this.GetObjectFromCell(y, x-1);
        if(E && E.posX < this.nlines)
        if(!E.isBomb && !E.isFlagged)
        {
          this.multi[y][x-1] = E.bombScan;
          if(E.bombScan == 0)
          {
            this.ClickCell(y, x-1);
            this.multi[y][x-1] = undefined;
          }
          this.GetObjectFromCellChangeStatus(y, x-1, "isOpened", true); 
        }
          
        //NE
        const NE = this.GetObjectFromCell(y-1, x-1);
        if(NE)
        if(!NE.isBomb && !NE.isFlagged)
        {
          this.multi[y-1][x-1] = NE.bombScan;
          if(NE.bombScan == 0)
          {
            this.ClickCell(y-1, x-1);
            this.multi[y-1][x-1] = undefined;
          }
          this.GetObjectFromCellChangeStatus(y-1, x-1, "isOpened", true); 
        }
          
        //NW
        const NW = this.GetObjectFromCell(y-1, x+1);
        if(NW)
        if(!NW.isBomb && !NW.isFlagged)
        {
          this.multi[y-1][x+1] = NW.bombScan;
          if(NW.bombScan == 0)
          {
            this.ClickCell(y-1, x+1);
            this.multi[y-1][x+1] = undefined;
          }
          this.GetObjectFromCellChangeStatus(y-1, x+1, "isOpened", true); 
        }
          
        //SE
        const SE = this.GetObjectFromCell(y+1, x-1);
        if(SE)
        if(!SE.isBomb && !SE.isFlagged)
        {
          this.multi[y+1][x-1] = SE.bombScan;
          if(SE.bombScan == 0)
          {
            this.ClickCell(y+1, x-1);
            this.multi[y+1][x-1] = undefined;
          }
          this.GetObjectFromCellChangeStatus(y+1, x-1, "isOpened", true); 
        }
          
        //SW
        const SW = this.GetObjectFromCell(y+1, x+1);
        if(SW)
        if(!SW.isBomb && !SW.isFlagged)
        {
          this.multi[y+1][x+1] = SW.bombScan;
          if(SW.bombScan == 0)
          {
            this.ClickCell(y+1, x+1);
            this.multi[y+1][x+1] = undefined;
          }
          this.GetObjectFromCellChangeStatus(y+1, x+1, "isOpened", true); 
        }
      }
    }
  }

  //Verifies if all the cells and are not bombs are open. If true, sets winCondition boolean to true and sets a score value to the user
  winClick()
  {
    this.winCondition = true;

    this.Cell.forEach(e => {
      if(e?.isBomb == false && e?.isOpened == false){
        this.winCondition = false
      }
    });

    if(this.winCondition == true)
    {
      clearInterval(this.timer) //Stops timer
      this.smile = "✨😎🎉";
      this.Cell.forEach(e => {
        if(e.isBomb == true) { 
          this.multi[e.posY][e.posX] = "💣" 
        };  
      });

      this.scoreValue = ((this.nlines * this.ncols) * 2 + this.nbombs - (this.timercount * 5));
      localStorage.setItem("score", JSON.stringify(this.scoreValue));

      setTimeout(() => {
        this.router.navigate(["/scoreboard"])
      }, 2500);
    }
  }

  //CellScan function used to give all the cells a pre-determined bomb scan value to store on the Cell object.
  //This way all Cell object instances have the number of bombs adjacent to them stored in an atribute from the start
  AdjacentCellsScan(y:number, x:number)
  {
    let bscan:number = 0;
    
    const c = this.GetObjectFromCell(y, x);

    const N = this.GetObjectFromCell(y-1, x);
    if(N?.isBomb == true)
    {
      bscan++;
    }
    else{
      this.ChangeCellBackgroundColor(y-1,x)
    }
    const S = this.GetObjectFromCell(y+1, x);
    if(S?.isBomb == true)
    {
      bscan++;
    }
    else{
      this.ChangeCellBackgroundColor(y+1,x)
    }
    const E = this.GetObjectFromCell(y, x-1);
    if(E?.isBomb == true)
    {
      bscan++;
    }
    else{
      this.ChangeCellBackgroundColor(y,x-1)
    }
    const W = this.GetObjectFromCell(y, x+1);
    if(W?.isBomb == true)
    {
      bscan++;
    }
    else{
      this.ChangeCellBackgroundColor(y, x+1)
    }
    const NE = this.GetObjectFromCell(y-1, x-1);
    if(NE?.isBomb == true)
    {
      bscan++;
    }
    else{
      this.ChangeCellBackgroundColor(y-1,x-1)
    }
      const NW = this.GetObjectFromCell(y-1, x+1);
    if(NW?.isBomb == true)
    {
      bscan++;
    }
    else{
      this.ChangeCellBackgroundColor(y-1,x+1)
    }
      const SE = this.GetObjectFromCell(y+1, x-1);
    if(SE?.isBomb == true)
    {
      bscan++;
    }
    else{
      this.ChangeCellBackgroundColor(y+1,x-1)
    }
      const SW = this.GetObjectFromCell(y+1, x+1);
    if(SW?.isBomb == true)
    {
      bscan++;
    }
    else{
      this.ChangeCellBackgroundColor(y+1,x+1)
    }

    return bscan;
  }

  //Function that runs every time a cell is right clicked
  //(initialized with x and y from ngFor indexes - *refer to HTML*)
  PlaceFlags(y:number, x:number) 
  {
    const c = this.GetObjectFromCell(y, x);

    //If cell has bomb, place flag.
    if(c?.isBomb == true && c?.isFlagged == false)
    {
      this.multi[y][x] = "🚩";
      this.score--;

      c.isFlagged = true

      this.ChangeCellBackgroundColor(y, x);
    }
    //Else if cell is empty, place flag.
    else if(c?.isOpened == false && c.isFlagged == false)
    {
      this.multi[y][x] = "🚩";
      this.score--;

      c.isFlagged = true;

      this.ChangeCellBackgroundColor(y, x);
    }
    //Else if cell has a flag, remove flag
    else if(c?.isFlagged == true)
    {
      //If cell has flag and was bombed, return cell to bomb
      if(c.isBomb == true)
      {
        this.multi[y][x] = undefined;
        this.score++;

        c.isFlagged = false;
      }
      //Else remove flag
      else
      {
        this.multi[y][x] = undefined;
        this.score++;

        c.isFlagged = false;
      }
    } 
    return false
  }

  //Gets the object from the array using multi[y][x] values 
  GetObjectFromCell(y:number, x:number){
    const c = this.Cell.find((obj) => {
      return obj.posY === y && obj.posX === x;
    });
  
    return c;
  }

  //Gets the object from the array using multi[y][x] values and changes one of its status
  GetObjectFromCellChangeStatus(y:number, x:number, status:string, value:boolean)
  {
    const c = this.Cell.find((obj) => {
      return obj.posY === y && obj.posX === x;
    });
    
    if (c) 
    {
      // --> Insert change of object status here <--
      switch (status) {
        case 'isBomb':
        c.isBomb = value;
          break;
        case 'isFlagged':
        c.isFlagged = value;
          break;
        case 'isOpened':
        c.isOpened = value;
          break;
        default:
          break;
      }
    }
  }

  //Timer (in seconds for now) - gets time argument, multiplies by 60 to transform into seconds 
  //and updates HTML element -> Must make timer show minutes and seconds...
  Timer(t:number)
  {
    this.timer = setInterval(() => {
      this.counter++;
      if(this.counter == 10)
      {
        this.pcounter++;
        this.counter = 0;
      }
      if(this.pcounter == 6)
      {
        this.mcounter++;
        this.pcounter = 0;
      }
      if(this.mcounter == 10)
      {
        this.timercount++;
        this.fmcounter++;
        this.mcounter = 0;
      }
    }, 1000)
  }

  //Changes the background color of cells on the grid
  //Function is called on click
  ChangeCellBackgroundColor(y:number, x:number) //Change bacgkround color of clicked cells
  {
    const c = this.GetObjectFromCell(y, x);
    let backgroundColorVariable = "";
    if(c?.isOpened == true && c.isBomb == true)
    {
      backgroundColorVariable = "rgb(235, 35, 35)";
    }
    else if(c?.isOpened)
    {
      backgroundColorVariable = "rgb(135, 135, 135)";
    }
    return backgroundColorVariable;
  }

  //Updates the color of the number of cells on the grid
  //Function is called on click
  ChangeCellNumberColor(y:number, x:number)
  {
    const c = this.GetObjectFromCell(y, x);
    let numberColorVariable = "";
    if(c?.isOpened){
      switch (c.bombScan) {
        case 1:
          numberColorVariable = "rgb(5, 184, 255)";
          break;
        case 2:
          numberColorVariable = "rgb(0, 209, 17)";
          break;
        case 3:
          numberColorVariable = "rgb(250, 253, 60)";
          break;
        case 4:
          numberColorVariable = "rgb(255, 0, 0)";
          break;
        case 5:
          numberColorVariable = "rgb(204, 0, 255)";
          break;
        case 6:
          numberColorVariable = "rgb(0, 192, 240)";
          break;
        case 7:
          numberColorVariable = "rgb(255, 2, 171)";
          break;
        case 8:
          numberColorVariable = "rgb(255, 145, 0)";
          break;
        default:
          break;
      }
    }
    return numberColorVariable;
  }

  //Reload the page for reset
  ResetGame(){
    window.location.reload();
  }

  //Changes the smile emoji on right-click
  Angrysmile()
  {
    if(this.smile == "🙃")
    {
      setTimeout(() => {
        this.smile = "🙂";
        }, 500)
        setTimeout(() => {
          this.smile = "😡";
          }, 1000) 
          setTimeout(() => {
            this.smile = "🤬";
            }, 1500) 
            setTimeout(() => {
              this.smile = "ඞ";
              }, 2000) 
    }
    if(this.smile == "ඞ")
    {
      this.smile = "🙃";
    }
  }
}

  //---------------------------------//
  //              Notes              //
  //---------------------------------//

  /*
  https://en.wikipedia.org/wiki/Minesweeper_(video_game) <-- IMPORTANT TO READ

  "Most variants of Minesweeper offer three default board configurations, 
  usually known as beginner, intermediate and expert, in order of 
  increasing difficulty. Beginner is usually on an 8x8 or 9x9 board 
  containing 10 mines, Intermediate is usually on a 16x16 board with 
  40 mines and expert is usually on a 30x16 board with 99 mines.
  Most variants also allow the player to play a custom board in which 
  the player can choose both the dimensions and number of mines of that 
  board."
  */