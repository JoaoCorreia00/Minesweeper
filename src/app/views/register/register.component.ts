import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, setDoc, doc, updateDoc, arrayUnion, getDoc } from 'firebase/firestore/lite';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {

  constructor(private fb: FormBuilder, private router:Router) { 
  }

  ngOnInit(): void { }

  app = initializeApp(environment.firebase);
  db = getFirestore(this.app);

  regexp = /^\S*$/;

  profileForm = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3), Validators.nullValidator, Validators.pattern(this.regexp)]],
    password: ['', [Validators.required, Validators.minLength(4), Validators.nullValidator, Validators.pattern(this.regexp)]]
  });

  username:string = "";
  password:string = "";
  
  Users:{
    name:string;
    pass:string;
  }[]=[];

  //Uploads the registered users to the Database
  async writeUserData(username:string, password:string) {

    await setDoc(doc(this.db, "users", username), {
      username: username,
      password: password,
      score: [],
      date: [],
    });
  }

  //Register function - Uses Reactive Forms for use of Validators
  async register()
  {
    if (this.profileForm.valid) 
    {
      this.username = this.profileForm.controls['username'].value;
      this.password = this.profileForm.controls['password'].value;
    }
    else{
      alert("Registration invalid, please try again.");
      location.reload();
    }
    
    //Check username availability
    const usersRef = doc(this.db, "users", this.username);
    const docUsers = await getDoc(usersRef)

    if(docUsers.exists()){
      alert("That username already exists");
    }
    else
    {
      this.writeUserData(this.username, this.password);
        
      this.router.navigate(["/login"]);
    }
  }  
}
