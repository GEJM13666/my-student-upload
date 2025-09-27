import prisma from '@/prisma/client';
import UploadForm from './UploadForm';

async function getStudents() {
  const students = await prisma.student.findMany({
    orderBy: {
      name: 'asc',
    },
  });
  return students;
}

export default async function UploadActivityPage() {
  const students = await getStudents();

  return <UploadForm students={students} />;
}
