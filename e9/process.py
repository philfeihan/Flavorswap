#!/usr/bin/python3
import cgi

# 开启 CGI 处理
form = cgi.FieldStorage()

# 获取 index.html 里定义的 name="name" 和 name="email"
user_name = form.getvalue("name", "Guest")
user_email = form.getvalue("email", "Not Provided")

print("Content-Type: text/html")
print()
print("<html><body>")
print(f"<h1>Registration Successful!</h1>")
print(f"p>Hello <b>{user_name}</b>, your email is <b>{user_email}</b>.</p>")
print("<p>The back-end has processed your data.</p>")
print("</body></html>")
