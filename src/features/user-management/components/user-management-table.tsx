import { useState } from 'react'
import { MoreHorizontal, UserCheck, UserX, Trash2, Edit, Phone, Building } from 'lucide-react'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { usersApi, type User } from '@/lib/users-api'
import { learningCentersApi } from '@/lib/learning-centers-api'
import { getLogoUrl } from '@/lib/media-utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { toast } from 'sonner'

interface UserManagementTableProps {
  data: User[]
  isLoading: boolean
  onEdit: (user: User) => void
  onRefresh: () => void
}

export function UserManagementTable({ data, isLoading, onEdit, onRefresh }: UserManagementTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: (id: number) => usersApi.delete(id),
    onSuccess: () => {
      toast.success('User deleted successfully')
      queryClient.invalidateQueries({ queryKey: ['users'] })
      onRefresh()
      setDeleteDialogOpen(false)
      setUserToDelete(null)
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete user')
    },
  })

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) => 
      usersApi.update(id, { is_active: !is_active } as any),
    onSuccess: () => {
      toast.success('User status updated successfully')
      queryClient.invalidateQueries({ queryKey: ['users'] })
      onRefresh()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update user status')
    },
  })

  const handleDelete = (user: User) => {
    setUserToDelete(user)
    setDeleteDialogOpen(true)
  }

  const handleToggleActive = (user: User) => {
    toggleActiveMutation.mutate({ id: user.id, is_active: user.is_active })
  }


  if (isLoading) {
    return (
      <div className='rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm'>
        <div className='p-8 text-center'>
          <div className='animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto'></div>
          <p className='mt-2 text-muted-foreground'>Loading users...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className='rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm'>

        {/* Table */}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Admin</TableHead>
              <TableHead>Learning Center</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className='w-[100px]'>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className='text-center h-24 text-muted-foreground'>
                  No admins found.
                </TableCell>
              </TableRow>
            ) : (
              data.map((user) => <AdminRow key={user.id} user={user} onEdit={onEdit} onToggleActive={handleToggleActive} onDelete={handleDelete} />)
            )}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        handleConfirm={() => userToDelete && deleteMutation.mutate(userToDelete.id)}
        title='Delete Admin'
        desc={`Are you sure you want to delete ${userToDelete?.name}? This action cannot be undone.`}
        confirmText='Delete Admin'
        isLoading={deleteMutation.isPending}
        destructive
      />
    </>
  )
}

// Separate component for admin row
function AdminRow({ user, onEdit, onToggleActive, onDelete }: { 
  user: User
  onEdit: (user: User) => void
  onToggleActive: (user: User) => void
  onDelete: (user: User) => void
}) {
  return (
    <TableRow className='hover:bg-muted/50'>
      {/* Admin */}
      <TableCell>
        <div className='flex items-center space-x-3'>
          <div className='flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-primary/20 to-primary/10 border border-primary/20'>
            <span className='text-sm font-medium text-primary'>
              {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
            </span>
          </div>
          <div>
            <div className='font-medium text-gray-900 dark:text-gray-100'>{user.name}</div>
            <div className='flex items-center text-sm text-muted-foreground'>
              <Phone className='mr-1 h-3 w-3' />
              {user.phone}
            </div>
          </div>
        </div>
      </TableCell>

      {/* Learning Center - will show name and logo */}
      <LearningCenterCell learningCenterId={user.learning_center_id} />

      {/* Created */}
      <TableCell>
        <div className='text-sm text-muted-foreground'>
          {format(new Date(user.created_at), 'MMM dd, yyyy')}
        </div>
      </TableCell>

      {/* Actions */}
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant='ghost' 
              className='h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-800'
            >
              <span className='sr-only'>Open menu</span>
              <MoreHorizontal className='h-4 w-4' />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-48'>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onEdit(user)}>
              <Edit className='mr-2 h-4 w-4' />
              Edit Admin
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onToggleActive(user)}>
              {user.is_active ? (
                <>
                  <UserX className='mr-2 h-4 w-4' />
                  Deactivate
                </>
              ) : (
                <>
                  <UserCheck className='mr-2 h-4 w-4' />
                  Activate
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => onDelete(user)}
              className='text-red-600 dark:text-red-400'
            >
              <Trash2 className='mr-2 h-4 w-4' />
              Delete Admin
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

// Learning Center Cell Component 
function LearningCenterCell({ learningCenterId }: { learningCenterId: number }) {
  const { data: learningCenters = [] } = useQuery({
    queryKey: ['learning-centers'],
    queryFn: () => learningCentersApi.list(),
  })

  const center = (learningCenters as any[]).find((c: any) => c.id === learningCenterId)

  return (
    <TableCell>
      {center ? (
        <div className='flex items-center space-x-3'>
          <Avatar className='h-8 w-8'>
            <AvatarImage src={getLogoUrl(center.logo)} alt={center.name} />
            <AvatarFallback>
              <Building className='h-4 w-4' />
            </AvatarFallback>
          </Avatar>
          <div>
            <div className='font-medium text-gray-900 dark:text-gray-100'>{center.name}</div>
            <div className='text-sm text-muted-foreground'>ID: {center.id}</div>
          </div>
        </div>
      ) : (
        <div className='flex items-center text-sm text-muted-foreground'>
          <Building className='mr-2 h-4 w-4' />
          <span>Center #{learningCenterId}</span>
        </div>
      )}
    </TableCell>
  )
}