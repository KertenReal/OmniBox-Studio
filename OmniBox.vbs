Set fso = CreateObject("Scripting.FileSystemObject")
baseDir = fso.GetParentFolderName(WScript.ScriptFullName)
venvPyw = baseDir & "\orchestrator\.venv\Scripts\pythonw.exe"
shellScript = baseDir & "\orchestrator\desktop_shell.pyw"
Set sh = CreateObject("WScript.Shell")
If fso.FileExists(venvPyw) Then
    sh.Run """" & venvPyw & """ """ & shellScript & """", 0, False
Else
    sh.Run "pythonw """ & shellScript & """", 0, False
End If
