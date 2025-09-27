import prisma from '@/prisma/client';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface StudentActivitiesPageProps {
  params: {
    id: string;
  };
}

async function getStudentWithActivities(id: string) {
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      activities: {
        orderBy: {
          date: 'desc',
        },
        include: {
          photos: {
            orderBy: {
              createdAt: 'asc',
            },
          },
        },
      },
    },
  });
  return student;
}

export default async function StudentActivitiesPage({ params }: StudentActivitiesPageProps) {
  const student = await getStudentWithActivities(params.id);

  if (!student) {
    notFound();
  }

  return (
    <div className="max-w-6xl mx-auto mt-10 p-8">
      <div className="mb-8">
        <Link href="/students" className="text-indigo-600 hover:underline mb-4 block">&larr; Back to Students List</Link>
        <h1 className="text-4xl font-bold text-gray-800">{student.name}</h1>
        <p className="text-lg text-gray-500">Student ID: {student.id}</p>
      </div>

      {student.activities.length === 0 ? (
        <div className="text-center py-12 px-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold text-gray-700">No Activities Found</h2>
            <p className="mt-2 text-gray-500">This student has not uploaded any activities yet.</p>
            <Link href="/student-activities/upload" className="mt-6 inline-block px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition">
                Upload First Activity
            </Link>
        </div>
      ) : (
        <div className="space-y-12">
          {student.activities.map((activity) => (
            <div key={activity.id} className="p-6 bg-white rounded-lg shadow-md">
              <h2 className="text-2xl font-semibold text-gray-800">{activity.title}</h2>
              <p className="text-sm text-gray-500 mb-2">
                {new Date(activity.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              {activity.detail && <p className="text-gray-600 mb-4">{activity.detail}</p>}
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                {activity.photos.map((photo) => (
                  <div key={photo.id} className="relative aspect-square overflow-hidden rounded-lg shadow-sm">
                    <Image
                      src={photo.url}
                      alt={photo.filename}
                      layout="fill"
                      objectFit="cover"
                      className="transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                ))}
              </div>
               {activity.photos.length === 0 && (
                <p className="text-sm text-gray-400 italic mt-4">No photos for this activity.</p>
               )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
