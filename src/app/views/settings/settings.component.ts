import { TagPlaceholder } from '@angular/compiler/src/i18n/i18n_ast';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent implements OnInit {

  constructor(private router:Router) { }

  ngOnInit(): void {
    
  }

  settings:any = "easy";
  localsettings:string[] = [];
  nrows:any = undefined;
  ncolums:any = undefined;
  nbombs:any = undefined; 
  clicked:boolean = false;
  customAlert:boolean = false;

  send(){
    if(this.settings == "easy"){
      this.ncolums = 9;
      this.nrows = 9;
      this.nbombs = 10;
    }
    if(this.settings == "medium"){
      this.ncolums = 16;
      this.nrows = 16;
      this.nbombs = 40; 
    }
    if(this.settings == "hard"){
      this.ncolums = 30;
      this.nrows = 16;
      this.nbombs = 99; 
    }

    if(isNaN(this.nrows) != false || isNaN(this.ncolums) != false || isNaN(this.nbombs) != false){
      alert("Please insert a valid number")
    }
    else{
      this.localsettings.push(this.nrows+" : "+this.ncolums+" : "+this.nbombs);

      localStorage.setItem("Settings", JSON.stringify(this.localsettings));

      this.router.navigate(["/game"])
    }
  }

  isCustom(){
    if(this.settings == "custom")
    {
      this.clicked = true;
    }
    else
    {
      this.clicked = false;
    }
    if(this.clicked == true)
    {
      if(!this.customAlert){
        alert("Custom values higher than the standard 'Hard' difficulty (30x16 grid) will obstruct the screen and possibly hinder the normal operation of the web application. Use at your own risk!")
        this.customAlert = true;
      }
      if(this.nbombs > (this.ncolums*this.nrows))
      { 
        alert("The number of bombs cannot exceed the number of available cells")
        this.nbombs = this.ncolums*this.nrows;
        return false;
      }
      else
      return true;
    }
    else
    {
      return false;
    }
  }
}
