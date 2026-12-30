import { Component, ElementRef, Renderer2 } from '@angular/core';
import { Menu, NavService } from '../../services/nav.service';
import { AuthService, User } from '../../services/auth.service';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Common_TabsService } from '../../../components/portfolio/services/common_tabs.service';
import { AuthPayload } from '../../../components/common/store/login-auth-params/auth.models';
import { CommonService } from '../../../services/common.service';
import { HeaderScopeService } from '../../services/header-scope.service';
import { ToastrService } from 'ngx-toastr';
interface Item {
  id: number;
  name: string;
  type: string;
  title: string;
  // Add other properties as needed
}
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})

export class HeaderComponent {
  get branches(): string[] { return this.scope.branches; }
  get buildings(): any[] { return this.scope.buildings; }
  set buildings(value: any[]) { this.scope.buildings = value; }
  get selectedBranch(): string | null { return this.scope.selectedBranch; }
  set selectedBranch(value: string | null) { this.scope.selectedBranch = value; }
  get selectedBuilding(): string | null { return this.scope.selectedBuilding; }
  set selectedBuilding(value: string | null) { this.scope.selectedBuilding = value; }

  get userInitials(): string {
    const name = (this.currentUser?.userName ?? '').trim();
    if (!name) { return ''; }
    const parts = name.split(/\s+/);
    const initials = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : name.slice(0, 2);
    return initials.toUpperCase();
  }

  cartItemCount: number = 5;
  public isCollapsed = true;
  notificationCount:number=0;
  notifications :any[]=[];
  // notifications: Array<{
  //   id: string;
  //   title: string;
  //   titleAccent?: string;
  //   body: string;
  //   icon: string;
  //   tone: 'primary' | 'info' | 'pink' | 'warning' | 'success';
  //   time: string;
  //   unread: boolean;
  // }> = [
  //   {
  //     id: 'not1',
  //     title: 'Your Order Has Been Shipped',
  //     body: 'Order No: 123456 Has Shipped To Your Delivery Address',
  //     icon: 'ti ti-gift',
  //     tone: 'primary',
  //     time: '2m',
  //     unread: true,
  //   },
  //   {
  //     id: 'not2',
  //     title: 'Discount Available',
  //     body: 'Discount Available On Selected Products',
  //     icon: 'ti ti-discount-2',
  //     tone: 'info',
  //     time: '18m',
  //     unread: true,
  //   },
  //   {
  //     id: 'not3',
  //     title: 'Account Has Been Verified',
  //     body: 'Your Account Has Been Verified Sucessfully',
  //     icon: 'ti ti-user-check',
  //     tone: 'pink',
  //     time: '1h',
  //     unread: true,
  //   },
  //   {
  //     id: 'not4',
  //     title: 'Order Placed',
  //     titleAccent: 'ID: #1116773',
  //     body: 'Order Placed Successfully',
  //     icon: 'ti ti-circle-check',
  //     tone: 'warning',
  //     time: '3h',
  //     unread: true,
  //   },
  //   {
  //     id: 'not5',
  //     title: 'Order Delayed',
  //     titleAccent: 'ID: 7731116',
  //     body: 'Order Delayed Unfortunately',
  //     icon: 'ti ti-clock',
  //     tone: 'success',
  //     time: 'Yesterday',
  //     unread: true,
  //   },
  // ];

  // get notificationCount(): number {
  //   return this.notifications.filter((n) => n.is_read).length;
  // }

  get isNotifyEmpty(): boolean {
    return this.notifications.length === 0;
  }
  public user: User | null = null;
  currentUser: AuthPayload | null = null;
  selectedLanguage: any;
  languages = [
    { code: 'EN', name: 'English', flag: './assets/images/flags/us_flag.jpg' },
    { code: 'AR', name: 'Arabic', flag: './assets/images/flags/uae_flag.jpg' }
  ];

  constructor(public navServices: NavService,
    private elementRef: ElementRef,
    private renderer: Renderer2,
    private authService: AuthService,
    private router: Router,
    private translate: TranslateService,
    private commontabservice:Common_TabsService,
    private commonservice:CommonService,
    private scope: HeaderScopeService,
    private toastr:ToastrService
  ) {
    const savedLang = localStorage.getItem('selectedLang') || 'EN';
    this.selectedLanguage = this.languages.find(l => l.code === savedLang) || this.languages[0];
    this.isDarkTheme = localStorage.getItem('ynex-theme-mode') === 'dark';
  }
  loadLookup(typeId:number,filterId: number, filterText?: string, filterText1?: string) {
    this.commontabservice.getMasterByType({
      typeId: typeId,
      filterId: filterId,
      filterText: filterText,
      filterText1: filterText1
    }).subscribe({
      next: (res: any) => {
        if (res.statusCode == 200 && res.objResult && res.objResult.table) {  
          if(typeId==11)
            this.buildings=res.objResult.table; 
          else if (typeId==105){
            this.notifications=res.objResult.table;
            this.notificationCount= this.notifications.filter((n) => !n.is_read).length
          }
          else if (typeId==135)
          {
            this.toastr.success("Successfully marked as read");
            setTimeout(() => {
              this.loadLookup(105,0,'0',this.currentUser?.roleCode);
            }, 2000);
          }
         
        }
        
      },
      error: (err) => {
        console.error(`Error fetching lookup ${filterId}:`, err);
      }
    });
  }
  logout(event: Event): void {
    event.preventDefault();  // Prevent default anchor behavior to allow Angular routing
    localStorage.clear();
    sessionStorage.clear();
    this.router.navigate(['/auth/login']);
  }







  isFullScreen = false;
  fullScreenIconVisible = true;
  exitFullScreenIconVisible = false;
  isDarkTheme = false;

  toggleFullScreen() {
    this.isFullScreen = !this.isFullScreen;
    this.fullScreenIconVisible = !this.isFullScreen;
    this.exitFullScreenIconVisible = this.isFullScreen;
  }

  themeChange(type: string, type1: string, type2: string) {
    this.elementRef.nativeElement.ownerDocument.documentElement?.setAttribute('class', type);
    this.elementRef.nativeElement.ownerDocument.documentElement?.setAttribute('style', "");
    localStorage.removeItem("ynex-background-mode-body");
    localStorage.removeItem("ynex-background-mode-dark");
    localStorage.setItem('ynex-theme-mode', type);
    this.elementRef.nativeElement.ownerDocument.documentElement?.setAttribute('data-header-styles', type1);
    localStorage.setItem('ynex-header-mode', type1);
    this.elementRef.nativeElement.ownerDocument.documentElement?.setAttribute('data-menu-styles', type2);
    localStorage.setItem('ynex-menu-mode', type2);
    const htmlElement = this.elementRef.nativeElement.ownerDocument.documentElement;

    this.isDarkTheme = type === 'dark';

    if (type == 'dark') {
      const darkbtn = document.querySelector(
        '#switcher-dark-theme'
      ) as HTMLInputElement;
      if (darkbtn) {
        darkbtn.checked = true;
      }
      this.renderer.setAttribute(htmlElement, 'data-menu-style', 'dark');

    } else {
      const lightbtn = document.querySelector(
        '#switcher-light-theme'
      ) as HTMLInputElement;
      if (lightbtn) {
        lightbtn.checked = true;
      }
      this.renderer.setAttribute(htmlElement, 'data-menu-style', 'light');

    }
  }
  redirect2home(){
    if(this.currentUser?.roleCode=="T")
    this.router.navigate(["/t_dashboard"]);
  else  if(this.currentUser?.roleCode=="V")
  this.router.navigate(["/v_dashboard"]);
  else  if(this.currentUser?.roleCode=="L")
  this.router.navigate(["/L_dashboard"]);
  else
    this.router.navigate(["/dashboard/crm"]);
  }
  toggleSidebar() {
    let html = this.elementRef.nativeElement.ownerDocument.documentElement;
    // const windowObject: any = window;
    if (localStorage.getItem('data-toggled') == 'true') {
      document.querySelector('html')?.getAttribute('data-toggled') ==
        'icon-overlay-close';
    } else if (html?.getAttribute('data-vertical-style') == 'overlay') {
      document.querySelector('html')?.getAttribute('data-toggled') != null
        ? document.querySelector('html')?.removeAttribute('data-toggled')
        : document
          .querySelector('html')
          ?.setAttribute('data-toggled', 'icon-overlay-close');
    } else if (localStorage.getItem('ynex-sidemenu-styles') == 'closed') {
      html?.setAttribute(
        'data-toggled',
        html?.getAttribute('data-toggled') == 'close-menu-close'
          ? ''
          : 'close-menu-close'
      );
    } else if (localStorage.getItem('ynex-sidemenu-styles') == 'icontext') {
      html?.setAttribute(
        'data-toggled',
        html?.getAttribute('data-toggled') == 'icon-text-close'
          ? ''
          : 'icon-text-close'
      );
    } else if (localStorage.getItem('ynex-sidemenu-styles') == 'detached') {
      html?.setAttribute(
        'data-toggled',
        html?.getAttribute('data-toggled') == 'detached-close'
          ? ''
          : 'detached-close'
      );
    } else if (localStorage.getItem('ynex-sidemenu-styles') == 'doublemenu') {
      html?.setAttribute(
        'data-toggled',
        html?.getAttribute('data-toggled') == 'double-menu-close'
          ? 'double-menu-open'
          : 'double-menu-close'
      );

      // document.querySelector('.slide-menu')?.classList.add('double-menu-active');
    }

    if (window.innerWidth <= 992) {
      html?.setAttribute(
        'data-toggled',
        html?.getAttribute('data-toggled') == 'open' ? 'close' : 'open'
      );
      if (html?.getAttribute('data-toggled') == 'open') {
        document.querySelector('#responsive-overlay')?.classList.add('active');
      }
    }
  }
  // Search
  public menuItems!: Menu[];
  public items!: Menu[];
  public text!: string;
  public SearchResultEmpty: boolean = false;
  ngOnInit() {
    this.currentUser = this.commonservice.getCurrentUser();
    const savedLang = localStorage.getItem('selectedLang') || 'EN';
    const htmlElement = this.elementRef.nativeElement.ownerDocument.documentElement;
    this.renderer.setAttribute(htmlElement, 'dir', savedLang === 'AR' ? 'rtl' : 'ltr');
    if(this.currentUser?.roleCode=="A"  )
      this.loadLookup(11,0,'',this.currentUser?.roleCode);
    this.loadLookup(105,0,'0',this.currentUser?.roleCode);
    this.navServices.items.subscribe((menuItems) => {
      this.items = menuItems;
    });
    this.isDarkTheme = htmlElement.classList.contains('dark')
      || localStorage.getItem('ynex-theme-mode') === 'dark';

  }

  Search(searchText: string) {
    if (!searchText) return this.menuItems = [];
    // items array which stores the elements
    const items: Item[] = [];
    // Converting the text to lower case by using toLowerCase() and trim() used to remove the spaces from starting and ending
    searchText = searchText.toLowerCase().trim();
    this.items.filter((menuItems: Menu) => {
      // checking whether menuItems having title property, if there was no title property it will return
      if (!menuItems?.title) return false;
      //  checking wheteher menuitems type is text or string and checking the titles of menuitems
      if (menuItems.type === 'link' && menuItems.title.toLowerCase().includes(searchText)) {
        // Converting the menuitems title to lowercase and checking whether title is starting with same text of searchText
        if (menuItems.title.toLowerCase().startsWith(searchText)) { // If you want to get all the data with matching to letter entered remove this line(condition and leave items.push(menuItems))
          // If both are matching then the code is pushed to items array
          items.push(menuItems as Item);
        }
      }
      //  checking whether the menuItems having children property or not if there was no children the return
      if (!menuItems.children) return false;
      menuItems.children.filter((subItems: Menu) => {
        if (!subItems?.title) return false;
        if (subItems.type === 'link' && subItems.title.toLowerCase().includes(searchText)) {
          if (subItems.title.toLowerCase().startsWith(searchText)) {         // If you want to get all the data with matching to letter entered remove this line(condition and leave items.push(subItems))
            items.push(subItems as Item);
          }

        }
        if (!subItems.children) return false;
        subItems.children.filter((subSubItems: Menu) => {
          if (subSubItems.title?.toLowerCase().includes(searchText)) {
            if (subSubItems.title.toLowerCase().startsWith(searchText)) { // If you want to get all the data with matching to letter entered remove this line(condition and leave items.push(subSubItems))
              items.push(subSubItems as Item);

            }
          }
        });
        return true;
      });
      return this.menuItems = items;
    });
    // Used to show the No search result found box if the length of the items is 0
    if (!items.length) {
      this.SearchResultEmpty = true;
    }
    else {
      this.SearchResultEmpty = false;
    }
    return true;
  }

  //  Used to clear previous search result
  clearSearch() {
    this.text = '';
    this.menuItems = [];
    this.SearchResultEmpty = false;
    return this.text, this.menuItems;
  }
  isCartEmpty: boolean = false;

  removeRow(rowId: string) {
    const rowElement = document.getElementById(rowId);
    if (rowElement) {
      rowElement.remove();


    }
    this.cartItemCount--;
    this.isCartEmpty = this.cartItemCount === 0;
  }
  removeTags(rowId: string) {
    const rowElement = document.getElementById(rowId);
    if (rowElement) {
      rowElement.remove();


    }
  }
  removeNotify(id: string): void {
    //this.notifications = this.notifications.filter((item) => item.code !== id);
    this.loadLookup(135,0,'',id);
  }

  markAllNotificationsRead(): void {
    let selected_codes='';
    this.notifications.map((row:any) => 
      selected_codes += !row.is_read ? row.code + "," : ''
  );
  this.loadLookup(135,0,'',selected_codes);
    //this.notifications = this.notifications.map((item) => ({ ...item, is_read: false }));
  }
  handleCardClick(event: MouseEvent) {
    // Prevent the click event from propagating to the container
    event.stopPropagation();
  }

  changeLanguage(lang: any) {
    this.selectedLanguage = lang;
    localStorage.setItem('selectedLang', lang.code);
    this.translate.use(lang.code);

    const htmlElement = this.elementRef.nativeElement.ownerDocument.documentElement;
    if (lang.code === 'AR') {
      this.renderer.setAttribute(htmlElement, 'dir', 'rtl');
      localStorage.setItem('ynex-dir', 'rtl');
    } else {
      this.renderer.setAttribute(htmlElement, 'dir', 'ltr');
      localStorage.setItem('ynex-dir', 'ltr');
    }
  }
}

