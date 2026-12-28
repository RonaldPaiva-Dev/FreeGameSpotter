; Instala só para a pessoa que abriu o instalador, sem pedir senha de administrador.

Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!include "WinVer.nsh"

!define NOME "FreeGameSpotter"
!define PROGRAMA "${NOME}.exe"

; "Resgate" foi o primeiro nome do app. Estas chaves e a pasta de dados continuam
; com ele para que a versão nova substitua a antiga e ache o que a pessoa marcou.
!define NOME_ANTIGO "Resgate"
!define CHAVE_DO_APP "Software\${NOME_ANTIGO}"
!define CHAVE_DE_REMOCAO "Software\Microsoft\Windows\CurrentVersion\Uninstall\${NOME_ANTIGO}"
!define PASTA_DE_DADOS "$LOCALAPPDATA\${NOME_ANTIGO}"

Name "${NOME}"
OutFile "${SAIDA}"
InstallDir "$LOCALAPPDATA\Programs\${NOME}"
InstallDirRegKey HKCU "${CHAVE_DO_APP}" "Pasta"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "${NOME} ${VERSAO}"

VIProductVersion "${VERSAO}.0.0"
VIAddVersionKey /LANG=1046 "ProductName" "${NOME}"
VIAddVersionKey /LANG=1046 "FileDescription" "Instalador do ${NOME}"
VIAddVersionKey /LANG=1046 "FileVersion" "${VERSAO}"
VIAddVersionKey /LANG=1046 "LegalCopyright" "RonaldPaiva-Dev"

!define MUI_ICON "${PASTA}/icone.ico"
!define MUI_UNICON "${PASTA}/icone.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\${PROGRAMA}"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o ${NOME} agora"

!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"

!macro FecharPrograma EXECUTAVEL
  nsExec::Exec 'taskkill /IM ${EXECUTAVEL}'
  Pop $0
!macroend

!macro ApagarVersaoAntiga
  ReadRegStr $1 HKCU "${CHAVE_DO_APP}" "Pasta"
  ${If} $1 != ""
    Delete "$1\${NOME_ANTIGO}.exe"
    ${If} $1 != $INSTDIR
      Delete "$1\${PROGRAMA}"
      Delete "$1\Desinstalar.exe"
      RMDir "$1"
    ${EndIf}
  ${EndIf}
  Delete "$SMPROGRAMS\${NOME_ANTIGO}.lnk"
  Delete "$DESKTOP\${NOME_ANTIGO}.lnk"
!macroend

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "O ${NOME} precisa do Windows de 64 bits." /SD IDOK
    Abort
  ${EndIf}
  ${IfNot} ${AtLeastWin10}
    MessageBox MB_ICONSTOP "O ${NOME} precisa do Windows 10 ou 11." /SD IDOK
    Abort
  ${EndIf}
FunctionEnd

Section "${NOME}"
  !insertmacro FecharPrograma "${NOME_ANTIGO}.exe"
  !insertmacro FecharPrograma "${PROGRAMA}"
  Sleep 700
  !insertmacro ApagarVersaoAntiga

  SetOutPath "$INSTDIR"
  SetOverwrite try
  File "/oname=${PROGRAMA}" "${EXE}"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$SMPROGRAMS\${NOME}.lnk" "$INSTDIR\${PROGRAMA}"
  CreateShortcut "$DESKTOP\${NOME}.lnk" "$INSTDIR\${PROGRAMA}"

  WriteRegStr HKCU "${CHAVE_DO_APP}" "Pasta" "$INSTDIR"
  WriteRegStr HKCU "${CHAVE_DE_REMOCAO}" "DisplayName" "${NOME}"
  WriteRegStr HKCU "${CHAVE_DE_REMOCAO}" "DisplayVersion" "${VERSAO}"
  WriteRegStr HKCU "${CHAVE_DE_REMOCAO}" "DisplayIcon" "$INSTDIR\${PROGRAMA}"
  WriteRegStr HKCU "${CHAVE_DE_REMOCAO}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${CHAVE_DE_REMOCAO}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegStr HKCU "${CHAVE_DE_REMOCAO}" "QuietUninstallString" '"$INSTDIR\Desinstalar.exe" /S'
  WriteRegDWORD HKCU "${CHAVE_DE_REMOCAO}" "NoModify" 1
  WriteRegDWORD HKCU "${CHAVE_DE_REMOCAO}" "NoRepair" 1
  SectionGetSize 0 $0
  WriteRegDWORD HKCU "${CHAVE_DE_REMOCAO}" "EstimatedSize" $0
SectionEnd

Section "Uninstall"
  !insertmacro FecharPrograma "${PROGRAMA}"
  Sleep 700

  Delete "$INSTDIR\${PROGRAMA}"
  Delete "$INSTDIR\Desinstalar.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\${NOME}.lnk"
  Delete "$DESKTOP\${NOME}.lnk"
  DeleteRegKey HKCU "${CHAVE_DE_REMOCAO}"
  DeleteRegKey HKCU "${CHAVE_DO_APP}"

  MessageBox MB_YESNO|MB_ICONQUESTION "Apagar também o que você marcou como resgatado neste computador?" /SD IDNO IDNO manter
  RMDir /r "${PASTA_DE_DADOS}\dados"
  RMDir "${PASTA_DE_DADOS}"
  manter:
SectionEnd
