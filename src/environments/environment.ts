// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
export const environment = {
  production: false,
     
       //apiurl: "https://localhost:44394/",
         //apiurl: "http://localhost:5296/",
         //apiurl: "https://localhost:7093/",
       apiurl: "http://development.orvillerealestate.com/",
        //apiurl: "https://orville.pulseadmin.in/",
        //apiurl: "https://appapi.orvillerealestate.com/",
        //apiurl:"http://stageapi.orvillerealestate.com/",

  firebase: {
    authDomain: "************************",
    projectId: "***********************************",
    storageBucket: "************************",
    messagingSenderId: "*********************",
    appId: "*******************************************",
    measurementId: "*********************"
  },
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
