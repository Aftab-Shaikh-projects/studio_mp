<?php
session_start();
require_once '../includes/db.php';

if (isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true) {
    header('Location: dashboard');
    exit;
}

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';
    
    if (!empty($username) && !empty($password)) {
        $stmt = $pdo->prepare("SELECT * FROM admins WHERE username = ?");
        $stmt->execute([$username]);
        $admin = $stmt->fetch();
        
        if ($admin && $password === $admin['password_hash']) {
            $_SESSION['admin_logged_in'] = true;
            $_SESSION['admin_id'] = $admin['id'];
            $_SESSION['admin_username'] = $admin['username'];
            
            header('Location: dashboard');
            exit;
        } else {
            $error = 'Invalid username or password.';
        }
    } else {
        $error = 'Please fill in all fields.';
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Login - MP Studio</title>
    <link rel="icon" type="image/webp" href="../assets/images/logo1.webp">
    <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;800&display=swap" rel="stylesheet">
    <style>
        body { 
            font-family: 'Manrope', sans-serif; 
            background-color: #F8F9FA; 
            color: #333; 
            display: flex; 
            justify-content: center; 
            align-items: center; 
            height: 100vh; 
            margin: 0; 
        }
        .login-box { 
            background: #ffffff; 
            padding: 50px 40px; 
            border-radius: 16px; 
            border: 1px solid rgba(0, 0, 0, 0.05); 
            width: 100%; 
            max-width: 400px; 
            box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.1);
        }
        h2 { 
            text-align: center; 
            margin-top: 0;
            margin-bottom: 30px;
            font-weight: 800;
            font-size: 2rem;
            letter-spacing: 2px;
        }
        h2 span.mp { color: #222; }
        h2 span.studio { color: #c09b5a; }
        .form-group { margin-bottom: 25px; position: relative; }
        label { display: block; margin-bottom: 10px; font-size: 0.9em; color: #555; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
        input[type="text"], input[type="password"] { 
            width: 100%; 
            padding: 14px 16px; 
            background: #F0F2F5; 
            border: 1px solid #ddd; 
            color: #333; 
            border-radius: 8px; 
            box-sizing: border-box; 
            font-family: 'Manrope', sans-serif;
            transition: border-color 0.3s;
        }
        input[type="text"]:focus, input[type="password"]:focus {
            outline: none;
            border-color: #c09b5a;
        }
        button { 
            width: 100%; 
            padding: 16px; 
            background: linear-gradient(135deg, #c09b5a, #a67c3b); 
            color: #fff; 
            border: none; 
            border-radius: 8px; 
            font-weight: 800; 
            font-size: 1.1rem;
            text-transform: uppercase;
            letter-spacing: 1px;
            cursor: pointer; 
            transition: transform 0.3s, box-shadow 0.3s; 
            font-family: 'Manrope', sans-serif;
        }
        button:hover { 
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(192, 155, 90, 0.3);
        }
        .error { 
            color: #ef4444; 
            margin-bottom: 20px; 
            text-align: center; 
            font-size: 0.9em; 
            background: rgba(239, 68, 68, 0.1);
            padding: 10px;
            border-radius: 6px;
            border-left: 3px solid #ef4444;
        }
    </style>
</head>
<body>
    <div class="login-box">
        <h2><span class="mp">MP</span><span class="studio">STUDIO</span></h2>
        <?php if($error): ?>
            <div class="error"><?php echo htmlspecialchars($error); ?></div>
        <?php endif; ?>
        <form action="" method="POST">
            <div class="form-group">
                <label>Username</label>
                <input type="text" name="username" required autocomplete="off">
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" name="password" required autocomplete="off">
            </div>
            <button type="submit">Access Secure Panel</button>
        </form>
    </div>
</body>
</html>


