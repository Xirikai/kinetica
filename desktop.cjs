const {app,BrowserWindow,Menu}=require('electron');const path=require('node:path');
app.setName('Kinetica Sandbox');app.setAppUserModelId('com.personaltoys.kinetica');let win;
if(!app.requestSingleInstanceLock())app.quit();else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.show();win.focus();}});
 app.whenReady().then(async()=>{Menu.setApplicationMenu(null);win=new BrowserWindow({width:1380,height:930,minWidth:850,minHeight:620,title:'Кинетика · физическая песочница',backgroundColor:'#121b26',icon:path.join(__dirname,'web/icon.png'),webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});win.webContents.on('will-navigate',e=>e.preventDefault());win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.session.setPermissionRequestHandler((_w,_p,cb)=>cb(false));await win.loadFile(path.join(__dirname,'web/index.html'));win.show();});app.on('window-all-closed',()=>app.quit());
}
