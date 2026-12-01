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
  selector: 'app-forgot-password',
  standalone: true,
  imports: [RouterModule, FormsModule, ReactiveFormsModule, CommonModule],
  providers: [],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
})
export class ForgotPasswordComponent {
  public loginForm!: FormGroup;
  public error: string = '';
  public showPassword = false;
  public toggleClass = 'off-line';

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
      username: ['', Validators.required] 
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

    this.authservice.forgot_password(userName).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res["statusCode"] == "200") {
          if(res.objResult.statusCode=="200"){
              // Save user info in AuthService / localStorage
              this.toastr.show(res.objResult["message"]);
              this.router.navigate(['/auth/login']); 
          }
          else{
            let errorMsg = 'Invalid username or email address';
            this.toastr.error(errorMsg, 'Forgot Password', {
              timeOut: 3000,
              positionClass: 'toast-top-right',
            });
          }
        
        }
        else {
          let errorMsg = res["message"] || 'Invalid username or email address';
          if (errorMsg.includes('lblInvalidUsernamepwd') || errorMsg === 'Common.lblInvalidUsernamepwd') {
            errorMsg = 'Forgot Password';
          }
          this.error = errorMsg;
          this.toastr.error(errorMsg, 'Forgot Password', {
            timeOut: 3000,
            positionClass: 'toast-top-right',
          });
        }
      },
      error: (err) => {
        this.error = err.error?.message || 'Login failed';
        this.toastr.error(this.error, 'ynex', {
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
