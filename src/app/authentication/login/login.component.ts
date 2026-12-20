import { Component, Renderer2 } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { setAuthPropsData } from '../../components/common/store/login-auth-params/auth.actions';
import { AuthPayload } from '../../components/common/store/login-auth-params/auth.models';
import { CommonService } from '../../services/common.service';
import { Common_TabsService } from '../../components/portfolio/services/common_tabs.service';
import { selectCurrentUser } from '../../components/common/store/login-auth-params/auth.selectors';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, FormsModule, ReactiveFormsModule, CommonModule],
  providers: [],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  public loginForm!: FormGroup;
  public error: string = '';
  public showPassword = false;
  public toggleClass = 'off-line';
  curr_year: number = new Date().getFullYear();
  public isLoading = false;

  constructor(
    private authservice: AuthService,
    private router: Router,
    private formBuilder: FormBuilder,
    private renderer: Renderer2,
    private toastr: ToastrService, private authService: AuthService,
    private store: Store,
    private commonService: CommonService,
    private httpclient: HttpClient,
    private commontabservice:Common_TabsService

  ) { }

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  get form() {
    return this.loginForm.controls;
  }
  employeeData: any = null;


  loadError: string | null = null; 
  login() {
    if (!this.loginForm.valid) {
      this.error = 'Please enter valid username and password';
      return;
    }

    this.isLoading = true;
    const userName = this.loginForm.controls['username'].value;
    const password = this.loginForm.controls['password'].value;

    this.authservice.loginWithApi(userName, password).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res["statusCode"] == "200") {
          // Save user info in AuthService / localStorage
       
          if (res.objResult.access_token) {
            // Save in AuthService BehaviorSubject
             const authUser: AuthPayload = {
                userId: res.objResult.userId,
                companyId: res.objResult.company_id || 1,
                clientId: res.objResult.clientid || '',
                currencyCode: res.objResult.currency_code || '',
                userName: res.objResult.username,
                roleName: res.objResult.roleName,
                userCode: res.objResult.user_Code || '',
                roleCode: res.objResult.roleCode,
                token: res.objResult.access_token
              };
              this.storelogin_info(res.objResult.user_Code);
              // Dispatch once
              this.store.dispatch(setAuthPropsData(authUser));
              // If you're temporarily keeping currentUser in CommonService
              this.commonService.setCurrentUser(authUser);  
          }   
          this.isLoading = false;
          if(res.objResult.roleCode=="T")
             this.router.navigate(['/t_dashboard']); 
         else
            this.router.navigate(['/insights']); 
        }
        else {
          let errorMsg = res["message"] || 'Invalid username or password';
          if (errorMsg.includes('lblInvalidUsernamepwd') || errorMsg === 'Common.lblInvalidUsernamepwd') {
            errorMsg = 'Invalid username or password';
          }
          this.error = errorMsg;
          this.toastr.error(errorMsg, 'Login', {
            timeOut: 3000,
            positionClass: 'toast-top-right',
          });
        }
      },
      error: (err) => {
        this.error = err.error?.message || 'Login failed';
        this.toastr.error(this.error, 'Login Error', {
          timeOut: 3000,
          positionClass: 'toast-top-right',
        });
        this.isLoading = false;
      },
    });
  }
  storelogin_info(usercode:string){
    this.httpclient.get<any>('https://ipapi.co/json/').subscribe({
      next: (data:any) => {  
        this.commontabservice.getMasterByType({
          typeId: 95,
          filterId: 1,
          filterText: usercode,
          filterText1: JSON.stringify(data)
        }).subscribe({
          next: (res: any) => {  
          } 
        });

      },
      error: (error:any) => {
        console.error('Unable to get location', error);
      }
    });
  }
  toggleVisibility() {
    this.showPassword = !this.showPassword;
    this.toggleClass = this.showPassword ? 'line' : 'off-line';
  }

  ngOnDestroy(): void {
    const bodyElement = this.renderer.selectRootElement('body', true);
    this.renderer.removeAttribute(bodyElement, 'class');
  }
}
