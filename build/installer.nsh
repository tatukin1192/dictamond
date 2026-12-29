!macro customHeader
  !define MUI_FONT "Malgun Gothic"
  !define MUI_FONTSIZE 9
!macroend

!include "MUI2.nsh"
!include "Sections.nsh"

LangString CREATE_DESKTOP_SHORTCUT 1033 "Create a desktop shortcut"
LangString CREATE_DESKTOP_SHORTCUT 1041 "デスクトップにショートカットを作成する"
LangString CREATE_DESKTOP_SHORTCUT 1036 "Créer un raccourci sur le bureau"
LangString CREATE_DESKTOP_SHORTCUT 2052 "创建桌面快捷方式"
LangString CREATE_DESKTOP_SHORTCUT 1028 "建立桌面捷徑"
LangString CREATE_DESKTOP_SHORTCUT 1042 "바탕 화면에 바로 가기 만들기"
LangString CREATE_DESKTOP_SHORTCUT 3082 "Crear un acceso directo en el escritorio"
LangString CREATE_DESKTOP_SHORTCUT 1031 "Desktop-Verknüpfung erstellen"
LangString CREATE_DESKTOP_SHORTCUT 1040 "Crea un collegamento sul desktop"

LangString ASSOCIATE_FILES 1033 "Associate .dmdic and .exdc files with Dictamond"
LangString ASSOCIATE_FILES 1041 ".dmdic／.exdcファイルをDictamondに関連付ける"
LangString ASSOCIATE_FILES 1036 "Associer les fichiers .dmdic et .exdc à Dictamond"
LangString ASSOCIATE_FILES 2052 "将 .dmdic 和 .exdc 文件与 Dictamond 关联"
LangString ASSOCIATE_FILES 1028 "將 .dmdic 和 .exdc 檔案與 Dictamond 關聯"
LangString ASSOCIATE_FILES 1042 ".dmdic 및 .exdc 파일을 Dictamond에 연결"
LangString ASSOCIATE_FILES 3082 "Asociar archivos .dmdic y .exdc con Dictamond"
LangString ASSOCIATE_FILES 1031 ".dmdic- und .exdc-Dateien mit Dictamond verknüpfen"
LangString ASSOCIATE_FILES 1040 "Associa i file .dmdic e .exdc a Dictamond"

LangString OPEN_WITH 1033 "Open with Dictamond"
LangString OPEN_WITH 1041 "Dictamondで開く"
LangString OPEN_WITH 1036 "Ouvrir avec Dictamond"
LangString OPEN_WITH 2052 "使用 Dictamond 打开"
LangString OPEN_WITH 1028 "使用 Dictamond 開啟"
LangString OPEN_WITH 1042 "Dictamond으로 열기"
LangString OPEN_WITH 3082 "Abrir con Dictamond"
LangString OPEN_WITH 1031 "Mit Dictamond öffnen"
LangString OPEN_WITH 1040 "Apri con Dictamond"

!ifndef BUILD_UNINSTALLER
  !macro customInit
    SectionSetFlags 2 17
  !macroend

  !macro customPageAfterChangeDir
    !define MUI_COMPONENTSPAGE_NODESC
    !insertmacro MUI_PAGE_COMPONENTS
  !macroend

  Section "$(CREATE_DESKTOP_SHORTCUT)" SEC_DESKTOP_SHORTCUT
    CreateShortCut "$DESKTOP\${PRODUCT_FILENAME}.lnk" "$INSTDIR\${APP_FILENAME}.exe" "" "$INSTDIR\resources\icon.ico"
  SectionEnd

  Section "$(ASSOCIATE_FILES)" SEC_ASSOCIATE_FILES
  WriteRegStr HKCU "Software\Classes\.dmdic" "" "Dictamond.Dictionary"
  WriteRegStr HKCU "Software\Classes\.exdc" "" "Dictamond.Dictionary"
  WriteRegStr HKCU "Software\Classes\Dictamond.Dictionary" "" "Dictamond Dictionary"
  WriteRegStr HKCU "Software\Classes\Dictamond.Dictionary\DefaultIcon" "" "$INSTDIR\resources\file-icon.ico"
  WriteRegStr HKCU "Software\Classes\Dictamond.Dictionary\shell\open\command" "" '"$INSTDIR\${APP_FILENAME}.exe" "%1"'
  WriteRegStr HKCU "Software\Classes\.dmdic\OpenWithProgids" "Dictamond.Dictionary" ""
  WriteRegStr HKCU "Software\Classes\.exdc\OpenWithProgids" "Dictamond.Dictionary" ""
  WriteRegStr HKCU "Software\Dictamond\Capabilities" "ApplicationName" "Dictamond"
  WriteRegStr HKCU "Software\Dictamond\Capabilities" "ApplicationDescription" "Dictamond Dictionary"
  WriteRegStr HKCU "Software\Dictamond\Capabilities\FileAssociations" ".dmdic" "Dictamond.Dictionary"
  WriteRegStr HKCU "Software\Dictamond\Capabilities\FileAssociations" ".exdc" "Dictamond.Dictionary"
  WriteRegStr HKCU "Software\RegisteredApplications" "Dictamond" "Software\Dictamond\Capabilities"
  WriteRegStr HKCU "Software\Classes\Dictamond.Dictionary\shell\open" "MUIVerb" "$(OPEN_WITH)"
  WriteRegStr HKCU "Software\Classes\Dictamond.Dictionary\shell\open" "" "$(OPEN_WITH)"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\.dmdic\UserChoice"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\.exdc\UserChoice"
  System::Call 'Shell32::SHChangeNotify(i 0x8000000, i 0, i 0, i 0)'
  SectionEnd
!endif


!macro customUnInstall
  ${ifNot} ${isUpdated}
    DeleteRegKey HKCU "Software\Classes\Dictamond.Dictionary"
  ${endIf}
!macroend

!macro customInstall
  SectionGetFlags ${SEC_ASSOCIATE_FILES} $0
  IntOp $0 $0 & 1
  ${if} $0 == 1
  WriteRegStr HKCU "Software\Classes\.dmdic" "" "Dictamond.Dictionary"
  WriteRegStr HKCU "Software\Classes\.exdc" "" "Dictamond.Dictionary"
  WriteRegStr HKCU "Software\Classes\Dictamond.Dictionary" "" "Dictamond Dictionary"
  WriteRegStr HKCU "Software\Classes\Dictamond.Dictionary\DefaultIcon" "" "$INSTDIR\resources\file-icon.ico"
  WriteRegStr HKCU "Software\Classes\Dictamond.Dictionary\shell\open\command" "" '"$INSTDIR\${APP_FILENAME}.exe" "%1"'
  WriteRegStr HKCU "Software\Classes\.dmdic\OpenWithProgids" "Dictamond.Dictionary" ""
  WriteRegStr HKCU "Software\Classes\.exdc\OpenWithProgids" "Dictamond.Dictionary" ""
  WriteRegStr HKCU "Software\Dictamond\Capabilities" "ApplicationName" "Dictamond"
  WriteRegStr HKCU "Software\Dictamond\Capabilities" "ApplicationDescription" "Dictamond Dictionary"
  WriteRegStr HKCU "Software\Dictamond\Capabilities\FileAssociations" ".dmdic" "Dictamond.Dictionary"
  WriteRegStr HKCU "Software\Dictamond\Capabilities\FileAssociations" ".exdc" "Dictamond.Dictionary"
  WriteRegStr HKCU "Software\RegisteredApplications" "Dictamond" "Software\Dictamond\Capabilities"
  WriteRegStr HKCU "Software\Classes\Dictamond.Dictionary\shell\open" "MUIVerb" "$(OPEN_WITH)"
  WriteRegStr HKCU "Software\Classes\Dictamond.Dictionary\shell\open" "" "$(OPEN_WITH)"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\.dmdic\UserChoice"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\.exdc\UserChoice"
  System::Call 'Shell32::SHChangeNotify(i 0x8000000, i 0, i 0, i 0)'
  ${endIf}
!macroend
