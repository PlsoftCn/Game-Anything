@echo off
chcp 936 >nul
setlocal
cd /d "%~dp0"
set "PATH=C:\Windows\System32;C:\Windows;C:\Program Files\nodejs;%PATH%"

if not "%~1"=="" (
  node harness\cli\ga.mjs %*
  goto :end
)

:menu
cls
echo ==========================================================
echo   Game-Anything  ������   (ga ������)
echo   Ŀ¼: %CD%
echo ==========================================================
echo   1. �鿴ȫ���������
echo   2. �½���Ϸ�������ļ������һ�仰��ʼ��
echo   3. Ԥ��������Ϸ��ga serve��
echo   4. ���ձ�����Ϸ��ga verify��
echo   5. �����Լ죨ga doctor��
echo   6. ����Ŀ˵����README_zh.md��
echo   0. �˳�
echo ==========================================================
set "c="
set /p "c=��ѡ��: "
if "%c%"=="1" node harness\cli\ga.mjs --help & pause & goto :menu
if "%c%"=="2" (
  set "d="
  set /p "d=����Ϸ�ļ�������Ӣ�ģ��� my-game��: "
  node harness\cli\ga.mjs init "%d%"
  pause & goto :menu
)
if "%c%"=="3" (
  set "d="
  set /p "d=ҪԤ������Ϸ�ļ���: "
  node harness\cli\ga.mjs serve "%d%"
  pause & goto :menu
)
if "%c%"=="4" (
  set "d="
  set /p "d=Ҫ���յ���Ϸ�ļ���: "
  node harness\cli\ga.mjs verify "%d%" --details
  pause & goto :menu
)
if "%c%"=="5" node harness\cli\ga.mjs doctor --require-browser & pause & goto :menu
if "%c%"=="6" start "" README_zh.md & goto :menu
if "%c%"=="0" goto :end
goto :menu

:end
endlocal