import { Component, OnInit } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, setDoc, doc, updateDoc, arrayUnion, getDoc } from 'firebase/firestore/lite';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-scoreboard',
  templateUrl: './scoreboard.component.html',
  styleUrls: ['./scoreboard.component.scss']
})
export class ScoreboardComponent implements OnInit {

  /* items: Observable<any[]>;
  constructor(firestore: AngularFirestore) {
    this.items = firestore.collection('items').valueChanges();
   } <-- Retirar: Firebase testing */

  ngOnInit(): void { this.getScorefromDB(); this.updateUploadScore(); }

  scores:any[] = [];
  dates:any[] = [];
  currDate:any = new Date().toLocaleString();

  //@ts-ignore
  scoreValue:number = JSON.parse(localStorage.getItem("score"));
  TCflag:any = localStorage.setItem("TermsConditions", "true");
  //@ts-ignore
  username:string = localStorage.getItem("currUser");  //get currUser

  app = initializeApp(environment.firebase);
  db = getFirestore(this.app);
  
  public async getScorefromDB(){
    const usersRef = doc(this.db, "users", this.username);
    const docUsers = await getDoc(usersRef);

    if(docUsers.exists())
    {
      this.scores = docUsers.get("score");
      this.dates = docUsers.get("date");
    }
  }

  public async updateUploadScore(){
    const usersRef = doc(this.db, "users", this.username);
    const docUsers = await getDoc(usersRef);
    
    if(docUsers.exists() && this.scoreValue != -10000000000000000)
    {
      this.scores.push(this.scoreValue);
      this.dates.push(this.currDate);
      
    
      localStorage.setItem("score", JSON.stringify(-10000000000000000));

      //Re-set the upudated score and dates array to the DB
      setDoc(doc(this.db, "users", this.username), {
        score: this.scores
      }, { merge: true });
      setDoc(doc(this.db, "users", this.username), {
        date: this.dates
      }, { merge: true });
    }
  }


}
