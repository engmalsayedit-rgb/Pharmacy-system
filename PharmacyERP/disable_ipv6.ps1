Start-Process powershell -ArgumentList '-NoProfile -ExecutionPolicy Bypass -Command "Disable-NetAdapterBinding -Name ''*'' -ComponentID ms_tcpip6"' -Verb RunAs
