import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc } from 'firebase/firestore/lite';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  constructor(private router:Router) { }

  ngOnInit(): void { }

  //Initialize the database
  app = initializeApp(environment.firebase);
  db = getFirestore(this.app);

  //Variasbles
  username:string="";
  password:string="";
  users:any[]=[];
  currUser:string="";

  //Login function
  async login(u:string, p:string)
  {
    const usersRef = doc(this.db, "users", this.username);
    const docUsers = await getDoc(usersRef)

    //Check username and password match
    if(docUsers.exists() && (this.password == docUsers.get("password")))
    {
      localStorage.setItem("currUser", docUsers.get("username"));
      localStorage.setItem("TermsConditions", "false");

      this.router.navigate(["/settings"]);
    }
    else
    {
      alert("Incorrect username or password");
    }
  }
}
