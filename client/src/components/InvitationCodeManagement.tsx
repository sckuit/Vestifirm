import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import type { InvitationCode } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const invitationCodeSchema = z.object({
  code: z.string().min(1, "Code is required").toUpperCase(),
  role: z.enum(["admin", "manager", "user", "invitee"]),
  maxUses: z.number().min(1, "Max uses must be at least 1"),
  status: z.enum(["active", "expired", "depleted"]),
  expiresAt: z.string().optional(),
});

type InvitationCodeFormData = z.infer<typeof invitationCodeSchema>;

export default function InvitationCodeManagement() {
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedCode, setSelectedCode] = useState<InvitationCode | null>(null);

  const { data: codes = [], isLoading } = useQuery<InvitationCode[]>({
    queryKey: ["/api/invitation-codes"],
  });

  const form = useForm<InvitationCodeFormData>({
    resolver: zodResolver(invitationCodeSchema),
    defaultValues: {
      code: "",
      role: "user",
      maxUses: 1,
      status: "active",
      expiresAt: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InvitationCodeFormData) => {
      return apiRequest("/api/invitation-codes", {
        method: "POST",
        body: JSON.stringify({
          code: data.code,
          role: data.role,
          maxUses: data.maxUses,
          expiresAt: data.expiresAt || null,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invitation-codes"] });
      toast({
        title: "Success",
        description: "Invitation code created successfully",
      });
      setIsCreateDialogOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create invitation code",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: InvitationCodeFormData }) => {
      return apiRequest(`/api/invitation-codes/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          code: data.code,
          role: data.role,
          maxUses: data.maxUses,
          status: data.status,
          expiresAt: data.expiresAt || null,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invitation-codes"] });
      toast({
        title: "Success",
        description: "Invitation code updated successfully",
      });
      setIsEditDialogOpen(false);
      setSelectedCode(null);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update invitation code",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/invitation-codes/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invitation-codes"] });
      toast({
        title: "Success",
        description: "Invitation code deleted successfully",
      });
      setIsDeleteDialogOpen(false);
      setSelectedCode(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete invitation code",
        variant: "destructive",
      });
    },
  });

  const handleCreate = (data: InvitationCodeFormData) => {
    createMutation.mutate(data);
  };

  const handleEdit = (code: InvitationCode) => {
    setSelectedCode(code);
    form.reset({
      code: code.code,
      role: code.role,
      maxUses: code.maxUses,
      status: code.status,
      expiresAt: code.expiresAt ? format(new Date(code.expiresAt), "yyyy-MM-dd") : "",
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdate = (data: InvitationCodeFormData) => {
    if (selectedCode) {
      updateMutation.mutate({ id: selectedCode.id, data });
    }
  };

  const handleDelete = (code: InvitationCode) => {
    setSelectedCode(code);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (selectedCode) {
      deleteMutation.mutate(selectedCode.id);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      active: "default",
      expired: "secondary",
      depleted: "destructive",
    };
    return <Badge variant={variants[status] || "default"}>{status}</Badge>;
  };

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      admin: "bg-red-500 text-white",
      manager: "bg-blue-500 text-white",
      user: "bg-green-500 text-white",
      invitee: "bg-gray-500 text-white",
    };
    return <Badge className={colors[role] || ""}>{role}</Badge>;
  };

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
          <div>
            <CardTitle>Invitation Codes</CardTitle>
            <CardDescription>Manage invitation codes for user registration</CardDescription>
          </div>
          <Button
            data-testid="button-create-code"
            onClick={() => setIsCreateDialogOpen(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Code
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading codes...</div>
          ) : codes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No invitation codes found. Create one to get started.
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Usage</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {codes.map((code) => (
                    <TableRow key={code.id} data-testid={`row-code-${code.id}`}>
                      <TableCell className="font-mono font-semibold">{code.code}</TableCell>
                      <TableCell>{getRoleBadge(code.role)}</TableCell>
                      <TableCell>
                        {code.currentUses} / {code.maxUses}
                      </TableCell>
                      <TableCell>{getStatusBadge(code.status)}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {code.expiresAt
                          ? format(new Date(code.expiresAt), "MMM dd, yyyy")
                          : "Never"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(code.createdAt), "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            data-testid={`button-edit-${code.id}`}
                            onClick={() => handleEdit(code)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            data-testid={`button-delete-${code.id}`}
                            onClick={() => handleDelete(code)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent data-testid="dialog-create-code">
          <DialogHeader>
            <DialogTitle>Create Invitation Code</DialogTitle>
            <DialogDescription>
              Generate a new invitation code for user registration
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(handleCreate)} className="space-y-4">
            <div>
              <Label htmlFor="code">Code</Label>
              <Input
                id="code"
                data-testid="input-code"
                {...form.register("code")}
                placeholder="INVITE2025"
                className="uppercase"
              />
              {form.formState.errors.code && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.code.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="role">Role</Label>
              <Select
                value={form.watch("role")}
                onValueChange={(value: any) => form.setValue("role", value)}
              >
                <SelectTrigger id="role" data-testid="select-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="invitee">Invitee</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="maxUses">Max Uses</Label>
              <Input
                id="maxUses"
                data-testid="input-max-uses"
                type="number"
                {...form.register("maxUses", { valueAsNumber: true })}
              />
              {form.formState.errors.maxUses && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.maxUses.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="expiresAt">Expires At (Optional)</Label>
              <Input
                id="expiresAt"
                data-testid="input-expires-at"
                type="date"
                {...form.register("expiresAt")}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsCreateDialogOpen(false);
                  form.reset();
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                data-testid="button-submit-create"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? "Creating..." : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent data-testid="dialog-edit-code">
          <DialogHeader>
            <DialogTitle>Edit Invitation Code</DialogTitle>
            <DialogDescription>
              Update the invitation code details
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(handleUpdate)} className="space-y-4">
            <div>
              <Label htmlFor="edit-code">Code</Label>
              <Input
                id="edit-code"
                data-testid="input-edit-code"
                {...form.register("code")}
                placeholder="INVITE2025"
                className="uppercase"
              />
              {form.formState.errors.code && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.code.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="edit-role">Role</Label>
              <Select
                value={form.watch("role")}
                onValueChange={(value: any) => form.setValue("role", value)}
              >
                <SelectTrigger id="edit-role" data-testid="select-edit-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="invitee">Invitee</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="edit-maxUses">Max Uses</Label>
              <Input
                id="edit-maxUses"
                data-testid="input-edit-max-uses"
                type="number"
                {...form.register("maxUses", { valueAsNumber: true })}
              />
              {form.formState.errors.maxUses && (
                <p className="text-sm text-destructive mt-1">
                  {form.formState.errors.maxUses.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="edit-status">Status</Label>
              <Select
                value={form.watch("status")}
                onValueChange={(value: any) => form.setValue("status", value)}
              >
                <SelectTrigger id="edit-status" data-testid="select-edit-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="depleted">Depleted</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="edit-expiresAt">Expires At (Optional)</Label>
              <Input
                id="edit-expiresAt"
                data-testid="input-edit-expires-at"
                type="date"
                {...form.register("expiresAt")}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditDialogOpen(false);
                  setSelectedCode(null);
                  form.reset();
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                data-testid="button-submit-edit"
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? "Updating..." : "Update"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent data-testid="dialog-delete-confirm">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Invitation Code</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the code "{selectedCode?.code}"? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedCode(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-testid="button-confirm-delete"
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
