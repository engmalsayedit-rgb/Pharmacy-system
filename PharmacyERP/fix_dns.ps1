
Start-Process powershell -ArgumentList '-NoProfile -ExecutionPolicy Bypass -Command "Add-Content -Path ''C:\Windows\System32\drivers\etc\hosts'' -Value ''`n82.178.158.43 api.nuget.org''"' -Verb RunAs
