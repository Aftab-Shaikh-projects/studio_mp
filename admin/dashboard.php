<?php
session_start();
require_once '../includes/db.php';

if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    header('Location: login.php');
    exit;
}

// Handle Delete
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['delete_id'])) {
    $delete_id = (int)$_POST['delete_id'];
    $stmt = $pdo->prepare("DELETE FROM inquiries WHERE id = ?");
    $stmt->execute([$delete_id]);
    
    $_SESSION['success_msg'] = "Inquiry deleted successfully.";

    // Redirect to avoid form resubmission
    $q = isset($_GET['q']) ? urlencode($_GET['q']) : '';
    $p = isset($_GET['page']) ? (int)$_GET['page'] : 1;
    header("Location: dashboard?q=$q&page=$p");
    exit;
}

// Search and Pagination parameters
$search = $_GET['q'] ?? '';
$page = isset($_GET['page']) && is_numeric($_GET['page']) ? (int)$_GET['page'] : 1;
if ($page < 1) $page = 1;
$limit = 10;
$offset = ($page - 1) * $limit;

// Base query parts
$where_clause = "";
$params = [];

if (!empty($search)) {
    $where_clause = "WHERE name LIKE ? OR email LIKE ? OR phone LIKE ? OR service LIKE ?";
    $searchTerm = "%$search%";
    $params = [$searchTerm, $searchTerm, $searchTerm, $searchTerm];
}

// Get total count for pagination
$count_stmt = $pdo->prepare("SELECT COUNT(*) FROM inquiries $where_clause");
$count_stmt->execute($params);
$total_records = $count_stmt->fetchColumn();
$total_pages = ceil($total_records / $limit);

// Fetch records
$query = "SELECT * FROM inquiries $where_clause ORDER BY created_at DESC LIMIT $limit OFFSET $offset";
$stmt = $pdo->prepare($query);
$stmt->execute($params);
$inquiries = $stmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard - MP Studio</title>
    <link rel="icon" type="image/webp" href="../assets/images/logo1.webp">
    <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Manrope', sans-serif; background-color: #f4f6f9; color: #333; margin: 0; padding: 0; }
        
        /* Header */
        .header { display: flex; justify-content: space-between; align-items: center; padding: 0 40px; height: 70px; background: #fff; box-shadow: 0 2px 10px rgba(0,0,0,0.05); position: sticky; top: 0; z-index: 100; }
        .header-brand { font-size: 1.4rem; font-weight: 800; letter-spacing: 1px; color: #222; }
        .header-brand span { color: #c09b5a; }
        .logout-btn { color: #ef4444; text-decoration: none; font-weight: 600; padding: 8px 16px; border: 1px solid #ef4444; border-radius: 6px; transition: 0.2s; font-size: 0.9rem; }
        .logout-btn:hover { background: #ef4444; color: #fff; }
        
        /* Main Container */
        .container { padding: 40px; max-width: 1300px; margin: 0 auto; }
        
        /* Toolbar (Title & Search) */
        .toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; flex-wrap: wrap; gap: 15px; }
        .toolbar h2 { margin: 0; font-size: 1.8rem; font-weight: 700; color: #111; }
        .search-form { display: flex; gap: 10px; }
        .search-form input[type="text"] { padding: 10px 15px; border: 1px solid #ddd; border-radius: 6px; width: 250px; font-family: 'Manrope', sans-serif; outline: none; transition: 0.2s; }
        .search-form input[type="text"]:focus { border-color: #c09b5a; box-shadow: 0 0 0 3px rgba(192, 155, 90, 0.1); }
        .search-form button { padding: 10px 20px; background: #222; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; transition: 0.2s; font-family: 'Manrope', sans-serif; }
        .search-form button:hover { background: #c09b5a; }
        .clear-btn { padding: 10px 15px; background: #e2e8f0; color: #475569; border-radius: 6px; text-decoration: none; font-weight: 600; transition: 0.2s; font-size: 0.9rem; }
        .clear-btn:hover { background: #cbd5e1; }

        /* Table Card */
        .table-card { background: #fff; border-radius: 12px; box-shadow: 0 5px 15px rgba(0,0,0,0.03); overflow: hidden; border: 1px solid #eaeaea; }
        table { width: 100%; border-collapse: collapse; text-align: left; }
        th, td { padding: 18px 20px; border-bottom: 1px solid #f0f0f0; }
        th { background: #fafafa; color: #666; font-weight: 600; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.5px; }
        tr:last-child td { border-bottom: none; }
        tr:hover td { background: #fdfbf7; }
        
        .name-cell { font-weight: 700; color: #111; font-size: 1rem; }
        .contact-cell { font-size: 0.9rem; color: #555; }
        .contact-cell .phone { color: #888; font-size: 0.85rem; margin-top: 3px; }
        .date-cell { font-size: 0.85rem; color: #777; white-space: nowrap; }
        
        .badge { display: inline-block; padding: 5px 10px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; background: rgba(192, 155, 90, 0.15); color: #9c7b41; }
        .budget-cell { font-weight: 600; color: #333; }
        
        .msg-cell { max-width: 250px; font-size: 0.9rem; color: #555; line-height: 1.4; }
        .msg-cell .truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
        
        /* Action Buttons */
        .btn-delete { background: #fee2e2; color: #dc2626; border: none; padding: 8px 12px; border-radius: 6px; cursor: pointer; font-weight: 600; font-family: 'Manrope', sans-serif; transition: 0.2s; font-size: 0.85rem; }
        .btn-delete:hover { background: #fca5a5; }

        /* Pagination */
        .pagination { display: flex; justify-content: space-between; align-items: center; padding: 20px; background: #fafafa; border-top: 1px solid #eaeaea; }
        .page-info { font-size: 0.9rem; color: #666; }
        .page-links { display: flex; gap: 5px; }
        .page-links a, .page-links span { padding: 8px 12px; border-radius: 6px; font-size: 0.9rem; font-weight: 600; text-decoration: none; color: #444; background: #fff; border: 1px solid #ddd; transition: 0.2s; }
        .page-links a:hover { border-color: #c09b5a; color: #c09b5a; }
        .page-links span.active { background: #c09b5a; color: #fff; border-color: #c09b5a; }
        
        .empty-state { text-align: center; padding: 60px 20px; color: #888; font-size: 1.1rem; }
        .empty-state svg { width: 50px; height: 50px; fill: #ddd; margin-bottom: 15px; }
    </style>
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
</head>
<body>
    <div class="header">
        <div class="header-brand">MP <span>STUDIO</span> ADMIN</div>
        <a href="logout.php" class="logout-btn">Logout</a>
    </div>
    
    <div class="container">
        <div class="toolbar">
            <h2>Inquiries Management</h2>
            <form class="search-form" action="dashboard" method="GET">
                <input type="text" name="q" placeholder="Search name, email, or service..." value="<?php echo htmlspecialchars($search); ?>">
                <button type="submit">Search</button>
                <?php if(!empty($search)): ?>
                    <a href="dashboard" class="clear-btn">Clear</a>
                <?php endif; ?>
            </form>
        </div>
        
        <div class="table-card">
            <?php if(count($inquiries) > 0): ?>
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Client Info</th>
                            <th>Service required</th>
                            <th>Budget</th>
                            <th>Message</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach($inquiries as $inq): ?>
                        <tr>
                            <td class="date-cell">
                                <?php echo date('M d, Y', strtotime($inq['created_at'])); ?><br>
                                <span style="color:#aaa; font-size: 0.8rem;"><?php echo date('h:i A', strtotime($inq['created_at'])); ?></span>
                            </td>
                            <td>
                                <div class="name-cell"><?php echo htmlspecialchars($inq['name']); ?></div>
                                <div class="contact-cell">
                                    <?php echo htmlspecialchars($inq['email']); ?>
                                    <div class="phone"><?php echo htmlspecialchars($inq['phone']); ?></div>
                                </div>
                            </td>
                            <td><span class="badge"><?php echo htmlspecialchars($inq['service']); ?></span></td>
                            <td class="budget-cell"><?php echo htmlspecialchars($inq['budget']); ?></td>
                            <td class="msg-cell">
                                <span class="truncate" title="<?php echo htmlspecialchars($inq['message']); ?>">
                                    <?php echo htmlspecialchars($inq['message']); ?>
                                </span>
                            </td>
                            <td>
                                <form id="delete-form-<?php echo $inq['id']; ?>" action="dashboard<?php echo !empty($search) ? '?q='.urlencode($search).'&page='.$page : '?page='.$page; ?>" method="POST">
                                    <input type="hidden" name="delete_id" value="<?php echo $inq['id']; ?>">
                                    <button type="button" class="btn-delete" onclick="confirmDelete(<?php echo $inq['id']; ?>)">Delete</button>
                                </form>
                            </td>
                        </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
                
                <!-- Pagination -->
                <?php if($total_pages > 1): ?>
                <div class="pagination">
                    <div class="page-info">
                        Showing <?php echo $offset + 1; ?> to <?php echo min($offset + $limit, $total_records); ?> of <?php echo $total_records; ?> entries
                    </div>
                    <div class="page-links">
                        <?php for($i = 1; $i <= $total_pages; $i++): ?>
                            <?php if($i === $page): ?>
                                <span class="active"><?php echo $i; ?></span>
                            <?php else: ?>
                                <a href="dashboard?page=<?php echo $i; ?><?php echo !empty($search) ? '&q='.urlencode($search) : ''; ?>"><?php echo $i; ?></a>
                            <?php endif; ?>
                        <?php endfor; ?>
                    </div>
                </div>
                <?php endif; ?>

            <?php else: ?>
                <div class="empty-state">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg><br>
                    <?php echo !empty($search) ? 'No inquiries found matching your search.' : 'No inquiries have been received yet.'; ?>
                </div>
            <?php endif; ?>
        </div>
    </div>
    <script>
        function confirmDelete(id) {
            Swal.fire({
                title: 'Are you sure?',
                text: "You won't be able to recover this inquiry!",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#dc2626',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Yes, delete it!'
            }).then((result) => {
                if (result.isConfirmed) {
                    document.getElementById('delete-form-' + id).submit();
                }
            })
        }
    </script>
    <?php if (isset($_SESSION['success_msg'])): ?>
    <script>
        Swal.fire({
            title: 'Deleted!',
            text: '<?php echo addslashes($_SESSION['success_msg']); ?>',
            icon: 'success',
            confirmButtonColor: '#10b981'
        });
    </script>
    <?php unset($_SESSION['success_msg']); ?>
    <?php endif; ?>
</body>
</html>


