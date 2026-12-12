import { NgModule } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SimplebarAngularModule } from 'simplebar-angular'; 
import { FormsModule, ReactiveFormsModule } from '@angular/forms'; 
import { ColorPickerModule, ColorPickerService } from 'ngx-color-picker'; 
import { TranslateModule, TranslateLoader } from "@ngx-translate/core";
import { AuthInterceptor } from './auth.interceptor';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
@NgModule({
    declarations: [
    ],

    imports: [
        CommonModule,
        RouterModule,
        SimplebarAngularModule,
        FormsModule,
        ReactiveFormsModule,
        ColorPickerModule,
        TranslateModule.forRoot()
        // NgxColorsModule
    ],
    exports: [
    ],
    providers: [ColorPickerService, TranslateModule,{
        provide: HTTP_INTERCEPTORS,
        useClass: AuthInterceptor,
        multi: true
      }],
})

export class AppModule { }
